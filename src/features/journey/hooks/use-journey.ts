import { useMutation, useQueries, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useSession } from '@/features/auth';
import { useDemoPosition } from '@/lib/demo-position';
import { useGps } from '@/lib/gps';
import { placeKeys, tripKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import { activeSeconds, distanceOf, legFor, segmentsOf, splitLegs } from '../domain/legs';
import type { DaySession, Photo, PhotoInput, SessionAction } from '../domain/types';
import { begin, finish, halt, useWalk } from './walker';

const { journey } = repositories;

const useUserId = () => useSession().data?.userId ?? '';

export function useSessions(tripId: string) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...tripKeys.journey(tripId), 'sessions', userId],
    queryFn: () => journey.sessions(tripId, userId),
    enabled: userId !== '',
  });
}

export const useCheckIns = (tripId: string) =>
  useQuery({
    queryKey: [...tripKeys.journey(tripId), 'check-ins'],
    queryFn: () => repositories.checkIns.checkIns(tripId),
  });

export function useTrack(tripId: string, sessionId?: string) {
  return useQuery({
    queryKey: [...tripKeys.journey(tripId), 'track', sessionId],
    queryFn: () => journey.track(sessionId ?? ''),
    enabled: !!sessionId,
  });
}

async function walk(session: DaySession, gap: boolean) {
  const [route, recorded] = await Promise.all([journey.demoRoute(session.dayId), journey.track(session.id)]);
  begin(session.id, route, recorded, gap);
}

export function useStartDay(tripId: string) {
  const client = useQueryClient();
  const userId = useUserId();
  return useMutation({
    mutationFn: async (dayId: string) => {
      const session = await journey.start(tripId, dayId, userId);
      await walk(session, false);
      return session;
    },
    onSettled: () => client.invalidateQueries({ queryKey: tripKeys.journey(tripId) }),
  });
}

export function useSessionAction(tripId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ session, action }: { session: DaySession; action: SessionAction }) => {
      if (action === 'pause') halt();
      if (action === 'end') finish();
      const next = await journey.apply(session.id, action);
      if (action === 'resume') await walk(next, true);
      return next;
    },
    onSettled: () => client.invalidateQueries({ queryKey: tripKeys.journey(tripId) }),
  });
}

function useSessionTrack(tripId: string, session?: DaySession) {
  const track = useTrack(tripId, session?.id);
  const walkState = useWalk();
  const isLive = !!session && walkState.sessionId === session.id;
  const needsWalk = session?.status === 'active' && walkState.sessionId !== session.id && track.isSuccess;

  useEffect(() => {
    if (needsWalk && session) walk(session, true);
  }, [needsWalk, session]);

  return {
    track,
    points: isLive ? walkState.live : (track.data ?? []),
    wasClosed: needsWalk,
    isMoving: isLive && walkState.isMoving,
    isAtEnd: isLive && walkState.total > 0 && walkState.live.length >= walkState.total,
  };
}

export function useDayJourney(tripId: string, dayId: string) {
  const sessions = useSessions(tripId);
  const checkIns = useCheckIns(tripId);
  const photos = usePhotos(tripId);
  const session = sessions.data?.find((item) => item.dayId === dayId);
  const { track, points, wasClosed, isMoving, isAtEnd } = useSessionTrack(tripId, session);
  const stops = (checkIns.data ?? []).filter((checkIn) => checkIn.sessionId === session?.id);
  const legs = session ? splitLegs(session.id, points, stops) : [];

  return {
    isLoading: sessions.isPending || checkIns.isPending || photos.isPending || (!!session && track.isPending),
    isError: sessions.isError || checkIns.isError || photos.isError || track.isError,
    refetch: () => {
      sessions.refetch();
      checkIns.refetch();
      photos.refetch();
    },
    session,
    legs,
    checkIns: stops,
    photos: (photos.data ?? []).filter((photo) => !!session && photo.sessionId === session.id),
    head: session?.status === 'ended' ? undefined : points.at(-1),
    last: points.at(-1),
    distance: legs.reduce((sum, leg) => sum + leg.distance, 0),
    seconds: activeSeconds(points),
    wasClosed,
    isMoving,
    isAtEnd,
  };
}

export function useLeg(tripId: string, legId: string) {
  const [sessionId, index] = legId.split(':');
  const sessions = useSessions(tripId);
  const checkIns = useCheckIns(tripId);
  const photos = usePhotos(tripId);
  const session = sessions.data?.find((item) => item.id === sessionId);
  const { track, points } = useSessionTrack(tripId, session);
  const stops = (checkIns.data ?? []).filter((checkIn) => checkIn.sessionId === sessionId);
  const legs = session ? splitLegs(session.id, points, stops) : [];
  const leg = legs[Number(index)];

  return {
    isLoading: sessions.isPending || checkIns.isPending || photos.isPending || (!!session && track.isPending),
    session,
    leg,
    photos: (photos.data ?? []).filter(
      (photo) => photo.sessionId === sessionId && legFor(legs, photo.takenAt)?.index === leg?.index,
    ),
  };
}

export const usePhotos = (tripId: string) =>
  useQuery({
    queryKey: [...tripKeys.journey(tripId), 'photos'],
    queryFn: () => journey.photos(tripId),
  });

function usePhotoMutation<T, R>(tripId: string, run: (input: T) => Promise<R>) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSettled: () =>
      Promise.all([
        client.invalidateQueries({ queryKey: [...tripKeys.journey(tripId), 'photos'] }),
        client.invalidateQueries({ queryKey: placeKeys.root }),
      ]),
  });
}

export function useAddPhotos(tripId: string) {
  const userId = useUserId();
  return usePhotoMutation(tripId, (inputs: PhotoInput[]) => journey.addPhotos(tripId, userId, inputs));
}

export const useUpdatePhoto = (tripId: string) =>
  usePhotoMutation(tripId, ({ id, ...changes }: Pick<Photo, 'id' | 'caption' | 'isPublic'>) =>
    journey.updatePhoto(id, changes),
  );

export const useRemovePhoto = (tripId: string) =>
  usePhotoMutation(tripId, (id: string) => journey.removePhoto(id));

export const useRestorePhoto = (tripId: string) =>
  usePhotoMutation(tripId, (photo: Photo) => journey.restorePhoto(photo));

export function usePosition() {
  const teleport = useDemoPosition((state) => state.teleport);
  const head = useWalk((state) => (state.sessionId ? state.live.at(-1) : undefined));
  const sessionId = useWalk((state) => state.sessionId);
  const fix = useGps((state) => state.fix);
  if (teleport) return { lat: teleport.lat, lng: teleport.lng, at: head?.at, sessionId, isTeleport: true };
  if (head) return { lat: head.lat, lng: head.lng, at: head.at, sessionId, isTeleport: false };
  if (fix)
    return { lat: fix.lat, lng: fix.lng, at: fix.at, sessionId, isTeleport: false, isMocked: fix.isMocked };
  return undefined;
}

export function useTripWalks(tripId: string) {
  const sessions = useSessions(tripId);
  const tracks = useQueries({
    queries: (sessions.data ?? []).map((session) => ({
      queryKey: [...tripKeys.journey(tripId), 'track', session.id],
      queryFn: () => journey.track(session.id),
    })),
  });
  const walks = (sessions.data ?? []).map((session, index) => {
    const points = tracks[index]?.data ?? [];
    return { session, distance: distanceOf(segmentsOf(points)), seconds: activeSeconds(points) };
  });
  return {
    isLoading: sessions.isPending || tracks.some((track) => track.isPending),
    walks,
    distance: walks.reduce((sum, walk) => sum + walk.distance, 0),
  };
}
