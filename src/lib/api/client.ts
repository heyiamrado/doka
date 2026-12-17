import { expoClient } from '@better-auth/expo/client';
import { createAuthClient } from 'better-auth/client';
import * as SecureStore from 'expo-secure-store';

import { env } from '@/lib/env';

import { failure, offline } from './errors';

const create = () =>
  createAuthClient({
    baseURL: env().apiUrl,
    plugins: [expoClient({ scheme: 'tripwithdoka', storagePrefix: 'tripwithdoka', storage: SecureStore })],
  });

let client: ReturnType<typeof create> | undefined;

export const authClient = () => (client ??= create());

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  headers.set('Cookie', await authClient().getCookie());
  const response = await fetch(`${env().apiUrl}${path}`, { ...init, credentials: 'omit', headers }).catch(
    () => {
      throw offline();
    },
  );
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw failure(response.status, body.error);
  return body as T;
}
