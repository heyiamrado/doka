import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { placeKeys, tripKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import { useDebounce } from 'use-debounce';

import type { Spot, StopChanges } from '../data/itinerary-repository';
import { readMapLink, shareTitle, type LinkSpot } from '../domain/map-link';
import type { Area } from '../domain/search-area';
import { findDestination } from '../data/destinations';
import { readPlusCode } from '../domain/plus-code';
import type { Address, PlaceInput, ReportReason, Stop, StopInput } from '../domain/types';

const { itinerary } = repositories;

export function useDays(tripId: string) {
  return useQuery({ queryKey: tripKeys.days(tripId), queryFn: () => itinerary.days(tripId) });
}

export function useStops(tripId: string) {
  const client = useQueryClient();
  return useQuery({
    queryKey: tripKeys.stops(tripId),
    queryFn: async () => {
      const stops = await itinerary.stops(tripId);
      await client.invalidateQueries({ queryKey: placeKeys.all });
      return stops;
    },
  });
}

export function usePlaceSearch(query: string, session: string, area?: Area) {
  const [wanted] = useDebounce(query.trim(), 350);
  return useQuery({
    queryKey: placeKeys.search(wanted, area),
    queryFn: () => itinerary.searchPlaces(wanted, session, area),
    enabled: wanted.length >= 2,
    staleTime: 5 * 60_000,
  });
}

export function useNearbyPlaces(spot?: Spot, radius = 150) {
  return useQuery({
    queryKey: placeKeys.nearby(spot, radius),
    queryFn: () => (spot ? itinerary.nearbyPlaces(spot, radius) : []),
    enabled: !!spot,
    staleTime: 5 * 60_000,
    placeholderData: keepPreviousData,
  });
}

export function usePastedSpot(text: string, near?: Spot) {
  const link = readMapLink(text);
  const code = link ? undefined : readPlusCode(text, findDestination, near);
  const url = link?.kind === 'open' ? link.url : '';
  const opened = useQuery({
    queryKey: placeKeys.link(url, near),
    queryFn: () => itinerary.openMapLink(url, near),
    enabled: !!url,
    staleTime: Infinity,
    retry: 1,
  });
  const fromUrl = opened.data && readMapLink(opened.data.url);
  const place = opened.data?.place;
  const read: LinkSpot | undefined =
    link?.kind === 'spot'
      ? link
      : code
        ? code
        : fromUrl?.kind === 'spot'
          ? fromUrl
          : place
            ? { kind: 'spot', ...place }
            : undefined;
  const title = shareTitle(text);
  const spot = read && { ...read, name: read.name ?? title };
  return {
    isLink: !!link || !!code,
    spot,
    isOpening: opened.isFetching,
    isBroken: !!link && !spot && !opened.isFetching,
    retry: () => opened.refetch(),
  };
}

export function useAddress(spot?: Spot) {
  return useQuery({
    queryKey: placeKeys.address(spot),
    queryFn: (): Promise<Address> => (spot ? itinerary.addressAt(spot) : Promise.resolve({})),
    enabled: !!spot,
    staleTime: Infinity,
  });
}

export function useSavedAround(spot?: Spot) {
  const client = useQueryClient();
  const near = spot && { lat: Number(spot.lat.toFixed(2)), lng: Number(spot.lng.toFixed(2)) };
  return useQuery({
    queryKey: placeKeys.around(near),
    queryFn: async () => {
      const places = near ? await itinerary.savedAround(near) : [];
      client.invalidateQueries({ queryKey: placeKeys.all, exact: true });
      return places;
    },
    enabled: !!near,
    staleTime: 10 * 60_000,
    placeholderData: keepPreviousData,
  });
}

export function useSimilarPlaces() {
  return useMutation({
    meta: { quiet: true },
    mutationFn: ({ name, spot }: { name: string; spot: Spot }) => itinerary.similarPlaces(name, spot),
  });
}

export function useAddPlace() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: PlaceInput) => itinerary.addPlace(input),
    onSuccess: () => client.invalidateQueries({ queryKey: placeKeys.all }),
  });
}

export function useReportPlace() {
  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: ReportReason }) => itinerary.reportPlace(id, reason),
  });
}

export function usePickPlace() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, session }: { id: string; session: string }) => itinerary.place(id, session),
    onSuccess: () => client.invalidateQueries({ queryKey: placeKeys.all }),
  });
}

export function usePlaces() {
  return useQuery({ queryKey: placeKeys.all, queryFn: () => itinerary.places(), staleTime: Infinity });
}

export function useStop(tripId: string, id: string) {
  const stops = useStops(tripId);
  return { ...stops, data: stops.data?.find((stop) => stop.id === id) };
}

function useStopMutation<T, R>(tripId: string, run: (input: T) => Promise<R>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: tripKeys.stops(tripId) }),
        client.invalidateQueries({ queryKey: tripKeys.days(tripId) }),
      ]),
  });
}

export function useAddStop(tripId: string) {
  return useStopMutation(tripId, (input: StopInput) => itinerary.addStop(tripId, input));
}

export function useUpdateStop(tripId: string) {
  return useStopMutation(tripId, ({ id, changes }: { id: string; changes: StopChanges }) =>
    itinerary.updateStop(tripId, id, changes),
  );
}

export function useRemoveStop(tripId: string) {
  return useStopMutation(tripId, (id: string) => itinerary.removeStop(tripId, id));
}

export function useRestoreStop(tripId: string) {
  return useStopMutation(tripId, (stop: Stop) => itinerary.restoreStop(stop));
}

export function useReorderStops(tripId: string) {
  const client = useQueryClient();
  const key = tripKeys.stops(tripId);
  return useMutation({
    meta: { quiet: true },
    mutationFn: ({ dayId, ids }: { dayId: string; ids: string[] }) => itinerary.reorder(tripId, dayId, ids),
    onMutate: async ({ ids }) => {
      await client.cancelQueries({ queryKey: key });
      const previous = client.getQueryData<Stop[]>(key);
      client.setQueryData<Stop[]>(key, (stops = []) => {
        const moved = new Map(stops.filter((stop) => ids.includes(stop.id)).map((stop) => [stop.id, stop]));
        const ordered = ids.flatMap((id) => moved.get(id) ?? []);
        return stops.map((stop) => (moved.has(stop.id) ? (ordered.shift() ?? stop) : stop));
      });
      return { previous };
    },
    onError: (_, __, context) => client.setQueryData(key, context?.previous),
    onSettled: () => client.invalidateQueries({ queryKey: key }),
  });
}
