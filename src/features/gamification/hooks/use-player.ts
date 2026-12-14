import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/features/auth';
import { useCheckIns } from '@/features/journey';
import { useMembers } from '@/features/planning';
import { playerKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import { rankPlayers } from '../domain/leaderboard';
import { levelProgress } from '../domain/levels';
import { totalPoints } from '../domain/points-rules';

const { checkIns: repository } = repositories;

const useUserId = () => useSession().data?.userId ?? '';

export function useBadges() {
  const userId = useUserId();
  return useQuery({
    queryKey: playerKeys.badges(userId),
    queryFn: () => repository.badges(userId),
    enabled: userId !== '',
  });
}

export function useSeeBadge() {
  const client = useQueryClient();
  return useMutation({
    meta: { quiet: true },
    mutationFn: (id: string) => repository.seeBadge(id),
    onSettled: () => client.invalidateQueries({ queryKey: playerKeys.all }),
  });
}

export function useLifetime() {
  const userId = useUserId();
  const checkIns = useQuery({
    queryKey: playerKeys.checkIns(userId),
    queryFn: () => repository.mine(userId),
    enabled: userId !== '',
  });
  const points = (checkIns.data ?? []).reduce((sum, checkIn) => sum + totalPoints(checkIn.points), 0);
  return {
    isLoading: checkIns.isPending,
    points,
    checkIns: checkIns.data?.length ?? 0,
    trips: new Set(checkIns.data?.map((checkIn) => checkIn.tripId)).size,
    ...levelProgress(points),
  };
}

export function useLeaderboard(tripId: string) {
  const userId = useUserId();
  const members = useMembers(tripId);
  const checkIns = useCheckIns(tripId);
  const players = (members.data ?? []).flatMap((member) =>
    member.userId ? [{ userId: member.userId, name: member.name }] : [],
  );
  return {
    isLoading: members.isPending || checkIns.isPending,
    isError: members.isError || checkIns.isError,
    refetch: () => {
      members.refetch();
      checkIns.refetch();
    },
    userId,
    standings: rankPlayers(players, checkIns.data ?? []),
    mine: (checkIns.data ?? []).filter((checkIn) => checkIn.userId === userId),
  };
}
