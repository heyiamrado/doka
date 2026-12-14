import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { authKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import type { ProfileChanges } from '../data/profile-repository';
import { useSession } from './use-auth';

const { profiles } = repositories;

export function useProfile() {
  const userId = useSession().data?.userId ?? '';
  return useQuery({
    queryKey: authKeys.profile(userId),
    queryFn: () => profiles.get(userId),
    enabled: userId !== '',
  });
}

export function useUpdateProfile() {
  const client = useQueryClient();
  const userId = useSession().data?.userId ?? '';
  return useMutation({
    mutationFn: (changes: ProfileChanges) => profiles.update(userId, changes),
    onSuccess: (profile) => client.setQueryData(authKeys.profile(userId), profile),
  });
}
