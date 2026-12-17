import { randomUUID } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { api, signUp } from './helpers.js';

const fresh = () => `jane_${randomUUID().slice(0, 8)}`;

describe('usernames', () => {
  it('saves a username in lower case', async () => {
    const { cookie } = await signUp();
    const name = fresh();
    const response = await api()
      .patch('/api/v1/me')
      .set('Cookie', cookie)
      .send({ username: name.toUpperCase() });
    expect(response.status).toBe(200);
    expect(response.body.username).toBe(name);
  });

  it('refuses a username someone else has with 409', async () => {
    const name = fresh();
    const first = await signUp();
    const second = await signUp();
    await api().patch('/api/v1/me').set('Cookie', first.cookie).send({ username: name });
    const response = await api().patch('/api/v1/me').set('Cookie', second.cookie).send({ username: name });
    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: 'This username is taken', code: 'username_taken' });
  });

  it.each(['ab', 'a'.repeat(21), 'jane doe', '.jane', 'jane..doe', 'admin', 'jäne'])(
    'rejects %s',
    async (name) => {
      const { cookie } = await signUp();
      const response = await api().patch('/api/v1/me').set('Cookie', cookie).send({ username: name });
      expect(response.status).toBe(400);
      expect(response.body.code).toBe('validation_failed');
    },
  );

  it('tells whether a username is free', async () => {
    const name = fresh();
    const { cookie } = await signUp();
    expect((await api().get(`/api/v1/usernames/${name}`).set('Cookie', cookie)).body).toEqual({
      available: true,
    });
    await api().patch('/api/v1/me').set('Cookie', cookie).send({ username: name });
    expect((await api().get(`/api/v1/usernames/${name}`).set('Cookie', cookie)).body).toEqual({
      available: false,
      reason: 'This username is taken',
    });
    expect((await api().get('/api/v1/usernames/root').set('Cookie', cookie)).body).toEqual({
      available: false,
      reason: 'This username is reserved',
    });
  });

  it('needs a session to check', async () => {
    expect((await api().get('/api/v1/usernames/anyone')).status).toBe(401);
  });
});
