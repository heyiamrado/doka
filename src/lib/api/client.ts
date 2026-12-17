import { expoClient } from '@better-auth/expo/client';
import { createAuthClient } from 'better-auth/client';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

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
  if (typeof init.body === 'string') headers.set('Content-Type', 'application/json');
  const isWeb = Platform.OS === 'web';
  if (!isWeb) headers.set('Cookie', await authClient().getCookie());
  const credentials = isWeb ? 'include' : 'omit';
  const response = await fetch(`${env().apiUrl}${path}`, { ...init, credentials, headers }).catch(() => {
    throw offline();
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw failure(response.status, body.error);
  return body as T;
}
