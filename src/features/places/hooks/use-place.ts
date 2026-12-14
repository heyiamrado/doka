import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';

import { useSession } from '@/features/auth';
import { placeKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

const { places } = repositories;

export function useStars(placeId: string) {
  const userId = useSession().data?.userId;
  const stars = useQuery({ queryKey: placeKeys.stars(placeId), queryFn: () => places.stars(placeId) });
  return {
    count: stars.data?.length ?? 0,
    isStarred: !!stars.data?.some((star) => star.userId === userId),
  };
}

export function useToggleStar(placeId: string) {
  const client = useQueryClient();
  const userId = useSession().data?.userId ?? '';
  return useMutation({
    meta: { quiet: true },
    mutationFn: () => places.toggleStar(userId, placeId),
    onSuccess: () => Haptics.selectionAsync(),
    onSettled: () => client.invalidateQueries({ queryKey: placeKeys.stars(placeId) }),
  });
}

export const useMoments = (placeId: string) =>
  useQuery({ queryKey: placeKeys.moments(placeId), queryFn: () => places.moments(placeId) });
