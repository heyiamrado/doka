import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useSession } from '@/features/auth';
import { tripKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import { activeSeconds, splitLegs } from '../domain/legs';
import type { DaySession, SessionAction } from '../domain/types';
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

export function useCheckIns(tripId: string) {
  const userId = useUserId();
  return useQuery({
    queryKey: [...tripKeys.journey(tripId), 'check-ins', userId],
    queryFn: () => journey.checkIns(tripId, userId),
    enabled: userId !== '',
  });
}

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

export function useDayJourney(tripId: string, dayId: string) {
  const sessions = useSessions(tripId);
  const checkIns = useCheckIns(tripId);
  const session = sessions.data?.find((item) => item.dayId === dayId);
  const track = useTrack(tripId, session?.id);
  const walkState = useWalk();
  const isLive = !!session && walkState.sessionId === session.id;
  const needsWalk = session?.status === 'active' && walkState.sessionId !== session.id && track.isSuccess;

  useEffect(() => {
    if (needsWalk && session) walk(session, true);
  }, [needsWalk, session]);

  const points = isLive ? walkState.live : (track.data ?? []);
  const stops = (checkIns.data ?? []).filter((checkIn) => checkIn.sessionId === session?.id);
  const legs = session ? splitLegs(session.id, points, stops) : [];

  return {
    isLoading: sessions.isPending || checkIns.isPending || (!!session && track.isPending),
    isError: sessions.isError || checkIns.isError || track.isError,
    refetch: () => {
      sessions.refetch();
      checkIns.refetch();
    },
    session,
    legs,
    checkIns: stops,
    head: session?.status === 'ended' ? undefined : points.at(-1),
    distance: legs.reduce((sum, leg) => sum + leg.distance, 0),
    seconds: activeSeconds(points),
    wasClosed: needsWalk,
    isMoving: isLive && walkState.isMoving,
    isAtEnd: isLive && walkState.total > 0 && walkState.live.length >= walkState.total,
  };
}
