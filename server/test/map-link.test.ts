import { afterEach, describe, expect, it, vi } from 'vitest';

import { readPlace } from '../src/services/places/link.js';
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
    expect(response.body).toMatchObject({ url: full });
    expect(calls).toEqual(['https://maps.app.goo.gl/AbC123xyz']);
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

describe('reading the place from a Google Maps phone link', () => {
  const coded =
    'https://www.google.com/maps/place/J56C%2B5R7+Monyda+boutique,+Kampot/data=!4m2!3m1!1s0x310837f8bf331e31:0x36daa1f9b186bbbf!18m1!1e1?utm_source=mstt_1';
  const named =
    'https://www.google.com/maps/place/Kampot+View+Boutique,+Kampong+Bay+Bridge,+Kampot/data=!4m2!3m1!1s0x31083661ad775b29:0xc320f9b76a6fa331';

  it('turns a Plus Code next to a town into the exact spot', () => {
    const place = readPlace(coded);
    expect(place).toMatchObject({
      name: 'Monyda boutique',
      address: 'Monyda boutique, Kampot',
      isExact: true,
    });
    expect(place?.lat).toBeCloseTo(10.6102, 3);
    expect(place?.lng).toBeCloseTo(104.172, 3);
  });

  it('falls back to the town for a link with only a name and address', () => {
    expect(readPlace(named)).toMatchObject({
      name: 'Kampot View Boutique',
      address: 'Kampot View Boutique, Kampong Bay Bridge, Kampot',
      isExact: false,
    });
  });

  it('answers the place with the opened link', async () => {
    let calls = 0;
    globalThis.fetch = vi.fn(async () => {
      calls += 1;
      return calls === 1 ? hop(coded) : hop();
    }) as typeof fetch;
    const { cookie } = await signUp();
    const response = await open('https://maps.app.goo.gl/CXFeVLE7Lq52uoz58', cookie);
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ url: coded, place: { name: 'Monyda boutique', isExact: true } });
    globalThis.fetch = realFetch;
  });

  it('reads a pasted full place link without fetching anything', async () => {
    const fetcher = vi.fn();
    globalThis.fetch = fetcher as typeof fetch;
    const { cookie } = await signUp();
    const response = await open(named, cookie);
    expect(response.status).toBe(200);
    expect(response.body.place).toMatchObject({ name: 'Kampot View Boutique', isExact: false });
    expect(fetcher).not.toHaveBeenCalled();
    globalThis.fetch = realFetch;
  });
});
