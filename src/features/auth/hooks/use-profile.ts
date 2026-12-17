import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { authKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import type { ProfileChanges } from '../data/profile-repository';
import type { Profile } from '../types';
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

function useSaved() {
  const client = useQueryClient();
  const userId = useSession().data?.userId ?? '';
  return { userId, onSuccess: (profile: Profile) => client.setQueryData(authKeys.profile(userId), profile) };
}

export function useSetAvatar() {
  const { userId, onSuccess } = useSaved();
  return useMutation({ mutationFn: (uri: string) => profiles.setAvatar(userId, uri), onSuccess });
}

export function useRemoveAvatar() {
  const { userId, onSuccess } = useSaved();
  return useMutation({ mutationFn: () => profiles.removeAvatar(userId), onSuccess });
}

export function useUsernameCheck(username: string) {
  const [settled, setSettled] = useState(username);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(username.trim().toLowerCase()), 400);
    return () => clearTimeout(timer);
  }, [username]);
  const query = useQuery({
    queryKey: authKeys.username(settled),
    queryFn: () => profiles.checkUsername(settled),
    enabled: settled.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 10_000,
  });
  return { ...query, isSettling: settled !== username.trim().toLowerCase() };
}
