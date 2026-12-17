import { useMutation, useQueryClient } from '@tanstack/react-query';
import { getDistance } from 'geolib';
import { useState } from 'react';

import { useSession } from '@/features/auth';
import { useCheckIns, usePosition, useSessions } from '@/features/journey';
import {
  useDays,
  usePlaces,
  useSavedAround,
  useStops,
  useTrip,
  type Place,
  type Stop,
} from '@/features/planning';
import { toIso } from '@/lib/dates';
import { playerKeys, tripKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import { areaCity } from '../domain/area';
import { blockReason, type Rejection } from '../domain/check-in-guard';
import { totalPoints } from '../domain/points-rules';

export type Candidate = {
  place: Place;
  stop?: Stop;
  distance?: number;
  lastAt?: string;
  reason?: Rejection;
};

const nearbyLimit = 3000;

export function useCandidates(tripId: string) {
  const userId = useSession().data?.userId ?? '';
  const trip = useTrip(tripId);
  const days = useDays(tripId);
  const stops = useStops(tripId);
  const places = usePlaces();
  const checkIns = useCheckIns(tripId);
  const position = usePosition();
  const around = useSavedAround(position);
  const [now] = useState(Date.now);

  if (!trip.data || !days.data || !stops.data || !places.data || !checkIns.data) {
    return {
      isLoading: true,
      city: '',
      featured: [],
      planned: [],
      nearby: [],
      position,
      find: () => undefined,
    };
  }
  const today = days.data.find((day) => day.date === toIso(new Date()));
  const placeById = new Map(places.data.map((place) => [place.id, place]));
  const destination = trip.data.destination;

  const candidate = (place: Place, stop?: Stop): Candidate => {
    const distance = position
      ? getDistance(
          { latitude: position.lat, longitude: position.lng },
          { latitude: place.lat, longitude: place.lng },
        )
      : undefined;
    const lastAt = checkIns.data
      .filter((checkIn) => checkIn.userId === userId && checkIn.placeId === place.id)
      .map((checkIn) => checkIn.at)
      .sort()
      .at(-1);
    return {
      place,
      stop,
      distance,
      lastAt,
      reason: blockReason({
        isTripActive: trip.data.status === 'active',
        distance,
        radius: place.radius,
        lastAt,
        now,
      }),
    };
  };

  const planned = stops.data
    .filter((stop) => stop.dayId === today?.id)
    .sort((a, b) => (a.position < b.position ? -1 : 1))
    .flatMap((stop) => {
      const place = placeById.get(stop.placeId);
      return place ? [candidate(place, stop)] : [];
    });
  const plannedIds = new Set(planned.map((item) => item.place.id));
  const city = areaCity(places.data, destination, position);
  const aroundIds = new Set((around.data ?? []).map((place) => place.id));
  const local = places.data.filter((place) => place.city === city || aroundIds.has(place.id));
  const byDistance = (a: Candidate, b: Candidate) => (a.distance ?? 0) - (b.distance ?? 0);
  const featured = local
    .filter((place) => place.blurb)
    .map((place) =>
      candidate(
        place,
        stops.data.find((stop) => stop.dayId === today?.id && stop.placeId === place.id),
      ),
    )
    .sort(byDistance);
  const nearby = local
    .filter((place) => !plannedIds.has(place.id))
    .map((place) => candidate(place))
    .filter((item) => item.place.blurb || item.distance === undefined || item.distance <= nearbyLimit)
    .sort(byDistance)
    .slice(0, position ? 12 : 0);

  const find = (placeId: string): Candidate | undefined => {
    const place = placeById.get(placeId);
    const stop = stops.data.find((item) => item.dayId === today?.id && item.placeId === placeId);
    return place ? candidate(place, stop) : undefined;
  };

  return { isLoading: false, city, featured, planned, nearby, position, find };
}

export function useCheckIn(tripId: string) {
  const client = useQueryClient();
  const userId = useSession().data?.userId ?? '';
  const position = usePosition();
  const sessions = useSessions(tripId);
  const open = sessions.data?.find((session) => session.status !== 'ended');
  return useMutation({
    mutationFn: ({ place, stop }: Candidate) => {
      if (!position) throw new Error('no_position');
      const isLive = !!open && position.sessionId === open.id;
      return repositories.checkIns.checkIn(tripId, userId, {
        placeId: place.id,
        stopId: stop?.id,
        sessionId: open?.id,
        lat: position.lat,
        lng: position.lng,
        at: isLive && position.at ? position.at : new Date().toISOString(),
      });
    },
    onSuccess: async (_, { stop }) => {
      if (stop) await repositories.itinerary.updateStop(tripId, stop.id, { visit: 'arrived' });
    },
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: tripKeys.journey(tripId) }),
        client.invalidateQueries({ queryKey: tripKeys.stops(tripId) }),
        client.invalidateQueries({ queryKey: playerKeys.all }),
      ]),
  });
}

export function useTripPoints(tripId: string) {
  const userId = useSession().data?.userId ?? '';
  const checkIns = useCheckIns(tripId);
  return (checkIns.data ?? [])
    .filter((checkIn) => checkIn.userId === userId)
    .reduce((sum, checkIn) => sum + totalPoints(checkIn.points), 0);
}

export function useAddToPlan(tripId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (checkInId: string) =>
      repositories.itinerary.restoreStop(await repositories.checkIns.addToPlan(checkInId)),
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: tripKeys.journey(tripId) }),
        client.invalidateQueries({ queryKey: tripKeys.stops(tripId) }),
      ]),
  });
}
