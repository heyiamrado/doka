import { describe, expect, it } from 'vitest';

import { api, signUp } from './helpers.js';

describe('/api/v1/me', () => {
  it('needs a session', async () => {
    const response = await api().get('/api/v1/me');
    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Sign in first', code: 'unauthenticated' });
  });

  it('returns the signed-in user with USD as home currency', async () => {
    const { user, cookie } = await signUp();
    const response = await api().get('/api/v1/me').set('Cookie', cookie);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: user.name, email: user.email, homeCurrency: 'USD' });
    expect(Object.keys(response.body).sort()).toEqual([
      'avatarUrl',
      'email',
      'homeCurrency',
      'id',
      'name',
      'username',
    ]);
    expect(response.body).toMatchObject({ username: null, avatarUrl: null });
  });

  it('updates name and home currency', async () => {
    const { cookie } = await signUp();
    const response = await api()
      .patch('/api/v1/me')
      .set('Cookie', cookie)
      .send({ name: 'Jane', homeCurrency: 'KHR' });
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: 'Jane', homeCurrency: 'KHR' });
  });

  it('rejects unknown fields so nobody can set an id or email', async () => {
    const { cookie } = await signUp();
    const response = await api().patch('/api/v1/me').set('Cookie', cookie).send({ email: 'x@example.com' });
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('validation_failed');
  });

  it('rejects a bad currency and an empty update', async () => {
    const { cookie } = await signUp();
    expect((await api().patch('/api/v1/me').set('Cookie', cookie).send({ homeCurrency: 'usd' })).status).toBe(
      400,
    );
    expect((await api().patch('/api/v1/me').set('Cookie', cookie).send({})).status).toBe(400);
  });

  it('rejects invalid JSON with the error shape', async () => {
    const { cookie } = await signUp();
    const response = await api()
      .patch('/api/v1/me')
      .set('Cookie', cookie)
      .set('Content-Type', 'application/json')
      .send('{"name":');
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('invalid_json');
  });

  it('only ever changes your own profile', async () => {
    const first = await signUp();
    const second = await signUp();
    await api().patch('/api/v1/me').set('Cookie', second.cookie).send({ name: 'Second' });
    const response = await api().get('/api/v1/me').set('Cookie', first.cookie);
    expect(response.body.name).toBe(first.user.name);
  });
});
