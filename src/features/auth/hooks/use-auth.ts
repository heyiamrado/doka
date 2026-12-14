import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { authKeys } from '@/lib/query/keys';
import { repositories } from '@/lib/repositories';

import type { SignUpInput } from '../data/auth-repository';
import type { Session } from '../types';

const { auth } = repositories;

export function useSession() {
  return useQuery({ queryKey: authKeys.session, queryFn: auth.getSession, staleTime: Infinity });
}

function useStart() {
  const client = useQueryClient();
  return (session: Session) => client.setQueryData(authKeys.session, session);
}

export function useSignIn() {
  const start = useStart();
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) => auth.signIn(email, password),
    onSuccess: start,
  });
}

export function useSignUp() {
  const start = useStart();
  return useMutation({ mutationFn: (input: SignUpInput) => auth.signUp(input), onSuccess: start });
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
