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
