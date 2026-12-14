import { useIsMutating, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { authKeys, tripKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import type { SignUpInput } from '../data/auth-repository';
import type { Session } from '../types';

const { auth, profiles, trips } = repositories;

const minimumPrepare = 1600;

export function useSession() {
  return useQuery({ queryKey: authKeys.session, queryFn: auth.getSession, staleTime: Infinity });
}

function useEnter() {
  const client = useQueryClient();
  return useMutation({
    mutationKey: authKeys.entry,
    mutationFn: async (session: Session) => {
      await Promise.all([
        client.prefetchQuery({
          queryKey: authKeys.profile(session.userId),
          queryFn: () => profiles.get(session.userId),
        }),
        client.prefetchQuery({ queryKey: tripKeys.list(), queryFn: () => trips.list(session.userId) }),
        new Promise((resolve) => setTimeout(resolve, minimumPrepare)),
      ]);
      return session;
    },
    onSuccess: (session) => client.setQueryData(authKeys.session, session),
  });
}

export function useSignIn() {
  const enter = useEnter();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => auth.signIn(email, password),
    onSuccess: (session) => enter.mutateAsync(session),
  });
}

export function useSignUp() {
  const enter = useEnter();
  return useMutation({
    mutationFn: (input: SignUpInput) => auth.signUp(input),
    onSuccess: (session) => enter.mutateAsync(session),
  });
}

export function useSignOut() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: auth.signOut,
    onSuccess: () => {
      client.removeQueries({ predicate: (query) => query.queryKey[0] !== authKeys.session[0] });
      client.setQueryData(authKeys.session, null);
    },
  });
}

export function useIsEntering() {
  return useIsMutating({ mutationKey: authKeys.entry }) > 0;
}
