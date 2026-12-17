import { afterEach, describe, expect, it, vi } from 'vitest';

import { api, signUp } from './helpers.js';

const realFetch = globalThis.fetch;

const hop = (location?: string) =>
  new Response(null, { status: location ? 302 : 200, headers: location ? { location } : {} });

const open = (url: string, cookie: string[] = []) =>
  api().get('/api/v1/places/link').query({ url }).set('Cookie', cookie);

describe('map share links', () => {
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('follows a short Google Maps link to the full one', async () => {
    const full = 'https://www.google.com/maps/place/Kep+Crab+Market/@10.4833,104.3167,17z';
    const calls: string[] = [];
    globalThis.fetch = vi.fn(async (input: string | URL | Request) => {
      calls.push(String(input));
      return calls.length === 1 ? hop(full) : hop();
    }) as typeof fetch;
    const { cookie } = await signUp();
    const response = await open('https://maps.app.goo.gl/AbC123xyz', cookie);
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ url: full });
    expect(calls).toEqual(['https://maps.app.goo.gl/AbC123xyz', full]);
  });

  it('stops at a redirect away from Google', async () => {
    const fetcher = vi.fn(async () => hop('https://evil.example/steal'));
    globalThis.fetch = fetcher as typeof fetch;
    const { cookie } = await signUp();
    const response = await open('https://maps.app.goo.gl/AbC123xyz', cookie);
    expect(response.status).toBe(422);
    expect(response.body.code).toBe('bad_link');
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('only takes short Google Maps links', async () => {
    const { cookie } = await signUp();
    expect((await open('https://evil.example/x', cookie)).status).toBe(400);
    expect((await open('http://maps.app.goo.gl/AbC', cookie)).status).toBe(400);
  });

  it('needs a signed-in user', async () => {
    expect((await open('https://maps.app.goo.gl/AbC123xyz')).status).toBe(401);
  });
});
