import { describe, expect, it } from 'vitest';

import { api, newUser, client, signUp } from './helpers.js';

describe('auth', () => {
  it('signs up and returns a session cookie without the password', async () => {
    const { response, cookie } = await signUp();
    expect(response.status).toBe(200);
    expect(cookie.join(';')).toContain('session_token');
    expect(JSON.stringify(response.body)).not.toContain('correct horse');
  });

  it('rejects a short password', async () => {
    const response = await api()
      .post('/api/auth/sign-up/email')
      .set(client())
      .send({ ...newUser(), password: 'short' });
    expect(response.status).toBe(400);
  });

  it('rejects a second account with the same email', async () => {
    const { user } = await signUp();
    const again = await api().post('/api/auth/sign-up/email').set(client()).send(user);
    expect(again.status).toBeGreaterThanOrEqual(400);
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const { user } = await signUp();
    const wrong = await api()
      .post('/api/auth/sign-in/email')
      .set(client())
      .send({ email: user.email, password: 'not the password' });
    const unknown = await api()
      .post('/api/auth/sign-in/email')
      .set(client())
      .send({ email: `nobody-${user.email}`, password: 'not the password' });
    expect(wrong.status).toBe(401);
    expect(unknown.status).toBe(401);
    expect(wrong.body).toEqual(unknown.body);
  });

  it('signs in with the right password', async () => {
    const { user } = await signUp();
    const response = await api()
      .post('/api/auth/sign-in/email')
      .set(client())
      .send({ email: user.email, password: user.password });
    expect(response.status).toBe(200);
  });

  it('signs out so the session no longer works', async () => {
    const { cookie } = await signUp();
    const out = await api().post('/api/auth/sign-out').set(client()).set('Cookie', cookie);
    expect(out.status).toBe(200);
    const me = await api().get('/api/v1/me').set('Cookie', cookie);
    expect(me.status).toBe(401);
  });
});
