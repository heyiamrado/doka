import { randomUUID } from 'node:crypto';

import request from 'supertest';

import { app } from '../src/app.js';

export const api = () => request(app);

const octet = () => Math.floor(Math.random() * 250) + 1;

export const client = (ip = `10.${octet()}.${octet()}.${octet()}`) => ({
  Origin: 'http://localhost:8081',
  'X-Forwarded-For': ip,
});

export const newUser = () => ({
  name: 'Jane Traveler',
  email: `jane-${randomUUID()}@example.com`,
  password: 'correct horse battery',
});

export async function signUp(user = newUser()) {
  const response = await api().post('/api/auth/sign-up/email').set(client()).send(user);
  const cookie = response.headers['set-cookie'];
  return { response, user, cookie: Array.isArray(cookie) ? cookie : [] };
}

export const sampleTrip = (changes: Record<string, unknown> = {}) => ({
  name: 'Kampot by the river',
  destination: 'Kampot, Cambodia',
  startDate: '2027-01-10',
  endDate: '2027-01-13',
  currency: 'USD',
  ...changes,
});

export async function createTrip(cookie: string[], body: Record<string, unknown> = sampleTrip()) {
  const response = await api().post('/api/v1/trips').set('Cookie', cookie).send(body);
  return response.body as { id: string; inviteCode: string };
}

export async function joinTrip(cookie: string[], code: string) {
  return api().post(`/api/v1/invites/${code}/join`).set(client()).set('Cookie', cookie);
}

export async function memberIdOf(cookie: string[], tripId: string, userId: string) {
  const response = await api().get(`/api/v1/trips/${tripId}/members`).set('Cookie', cookie);
  return (
    (response.body as { id: string; userId?: string }[]).find((member) => member.userId === userId)?.id ?? ''
  );
}

export async function userIdOf(cookie: string[]) {
  const response = await api().get('/api/v1/me').set('Cookie', cookie);
  return (response.body as { id: string }).id;
}
