import * as SecureStore from 'expo-secure-store';

import { AppError } from '@/lib/app-error';
import { db, demoUserId, latency } from '@/lib/local-db';
import { newId } from '@/lib/ids';

import type { Session } from '../types';
import type { AuthRepository } from './auth-repository';

const key = 'session';

const checkPassword = (password: string) => {
  if (password.length < 6) throw new AppError('auth', 'Password must be at least 6 characters.');
};

const findByEmail = (email: string) =>
  Object.values(db.getState().profiles).find(
    (profile) => profile.email.toLowerCase() === email.trim().toLowerCase(),
  );

const start = async (userId: string): Promise<Session> => {
  const session = { userId };
  await SecureStore.setItemAsync(key, JSON.stringify(session));
  return session;
};

export const localAuth: AuthRepository = {
  async getSession() {
    const saved = await SecureStore.getItemAsync(key);
    if (!saved) return null;
    const session: Session = JSON.parse(saved);
    return db.getState().profiles[session.userId] ? session : null;
  },

  async signIn(email, password) {
    await latency();
    checkPassword(password);
    return start(findByEmail(email)?.id ?? demoUserId);
  },

  async signUp({ name, email, password }) {
    await latency();
    checkPassword(password);
    if (findByEmail(email)) throw new AppError('conflict', 'An account with this email already exists.');
    const id = newId();
    db.setState((state) => ({
      profiles: {
        ...state.profiles,
        [id]: { id, name: name.trim(), email: email.trim(), homeCurrency: 'USD' },
      },
    }));
    return start(id);
  },

  async signOut() {
    await SecureStore.deleteItemAsync(key);
  },
};
