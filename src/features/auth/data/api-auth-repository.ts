import { authClient } from '@/lib/api/client';
import { failure, offline } from '@/lib/api/errors';
import { closeLive } from '@/lib/api/live';
import { AppError } from '@/lib/app-error';

import type { AuthRepository } from './auth-repository';

type Result = { data: { user: { id: string } } | null; error: { status?: number; message?: string } | null };

const messages: Record<number, string> = {
  401: 'Wrong email or password.',
  422: 'An account with this email already exists.',
  429: 'Too many attempts. Try again in 15 minutes.',
};

const session = async (call: () => Promise<Result>) => {
  const { data, error } = await call().catch(() => {
    throw offline();
  });
  if (error || !data) {
    if (!error?.status) throw offline();
    const failed = failure(error.status, messages[error.status] ?? error.message);
    throw error.status === 422 ? new AppError('conflict', failed.message) : failed;
  }
  return { userId: data.user.id };
};

export const apiAuth: AuthRepository = {
  async getSession() {
    const { data } = await authClient().getSession();
    return data ? { userId: data.user.id } : null;
  },

  signIn(email, password) {
    return session(() => authClient().signIn.email({ email: email.trim(), password }));
  },

  signUp({ name, email, password }) {
    return session(() => authClient().signUp.email({ name: name.trim(), email: email.trim(), password }));
  },

  async signOut() {
    await closeLive();
    await authClient().signOut();
  },
};
