import { randomUUID } from 'node:crypto';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { categoryOf } from '../src/services/places/index.js';
import { api, createTrip, signUp } from './helpers.js';
import { db } from '../src/db/client.js';
import { place, placesUsage } from '../src/db/schema.js';
import { env } from '../src/env.js';

const placeId = 'ChIJkepCrabMarket01';

const crab = {
  displayName: { text: 'Kep Crab Market' },
  location: { latitude: 10.4833, longitude: 104.3167 },
  primaryType: 'market',
  types: ['market', 'point_of_interest'],
  shortFormattedAddress: 'Kep',
  addressComponents: [{ longText: 'Kep', types: ['locality', 'political'] }],
};

const google = vi.fn();
const realFetch = globalThis.fetch;

beforeEach(async () => {
  google.mockReset();
  await db.delete(place);
  await db.delete(placesUsage);
  vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    const url = String(input);
    if (!/^https:\/\/(places\.googleapis|api\.tomtom)\.com\//.test(url)) return realFetch(input, init);
    const reply = google(url, init) as { status?: number; body?: unknown };
    return Promise.resolve(new Response(JSON.stringify(reply.body ?? {}), { status: reply.status ?? 200 }));
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  env.PLACES_PROVIDER = 'google';
});

describe('place search', () => {
  it('needs a session', async () => {
    expect((await api().get('/api/v1/places/search?q=kep')).status).toBe(401);
    expect((await api().get(`/api/v1/places/${placeId}`)).status).toBe(401);
  });

  it('suggests places near the trip with one session token and keeps the key on the server', async () => {
    const { cookie } = await signUp();
    const session = randomUUID();
    google.mockReturnValue({
      body: {
        suggestions: [
          {
            placePrediction: {
              placeId,
              structuredFormat: {
                mainText: { text: 'Kep Crab Market' },
                secondaryText: { text: 'Kep, Cambodia' },
              },
            },
          },
        ],
      },
    });
    const response = await api()
      .get(`/api/v1/places/search?q=crab&lat=10.48&lng=104.31&session=${session}`)
      .set('Cookie', cookie);
    expect(response.status).toBe(200);
    expect(response.body).toEqual([{ id: placeId, name: 'Kep Crab Market', address: 'Kep, Cambodia' }]);
    const [url, init] = google.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('https://places.googleapis.com/v1/places:autocomplete');
    expect(JSON.parse(String(init.body))).toMatchObject({
      input: 'crab',
      sessionToken: session,
      locationBias: { circle: { center: { latitude: 10.48, longitude: 104.31 } } },
    });
    expect(new Headers(init.headers).get('X-Goog-Api-Key')).toBe('test-key');
    expect(JSON.stringify(response.body)).not.toContain('test-key');
  });

  it('rejects short or odd input', async () => {
    const { cookie } = await signUp();
    expect((await api().get('/api/v1/places/search?q=k').set('Cookie', cookie)).status).toBe(400);
    expect((await api().get('/api/v1/places/search?q=kep&lat=10').set('Cookie', cookie)).status).toBe(400);
    expect((await api().get('/api/v1/places/search?q=kep&extra=1').set('Cookie', cookie)).status).toBe(400);
    expect(
      (await api().get('/api/v1/places/search?q=kep&countries=Cambodia').set('Cookie', cookie)).status,
    ).toBe(400);
    expect((await api().get('/api/v1/places/bad%20id!').set('Cookie', cookie)).status).toBe(400);
    expect(google).not.toHaveBeenCalled();
  });

  it('stops calling Google after the daily cap', async () => {
    const { cookie } = await signUp();
    google.mockReturnValue({ body: {} });
    const statuses = [];
    for (let attempt = 0; attempt < 6; attempt += 1) {
      statuses.push((await api().get('/api/v1/places/search?q=kep').set('Cookie', cookie)).status);
    }
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
    expect(google).toHaveBeenCalledTimes(5);
  });

  it('loads details once, then serves them from the database', async () => {
    const { cookie } = await signUp();
    google.mockReturnValue({ body: crab });
    const first = await api().get(`/api/v1/places/${placeId}?session=${randomUUID()}`).set('Cookie', cookie);
    expect(first.status).toBe(200);
    expect(first.body).toEqual({
      id: placeId,
      name: 'Kep Crab Market',
      city: 'Kep',
      category: 'shopping',
      lat: 10.4833,
      lng: 104.3167,
      radius: 100,
    });
    const second = await api().get(`/api/v1/places/${placeId}`).set('Cookie', cookie);
    expect(second.body).toEqual(first.body);
    expect(google).toHaveBeenCalledTimes(1);
  });

  it('answers 404 for a place Google doesn’t know', async () => {
    const { cookie } = await signUp();
    google.mockReturnValue({ status: 404 });
    const response = await api().get(`/api/v1/places/ChIJnothing000`).set('Cookie', cookie);
    expect(response.status).toBe(404);
    expect(response.body.code).toBe('not_found');
  });

  it('lists the places of a trip’s stops to its members only', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    google.mockReturnValue({ body: crab });
    await api().get(`/api/v1/places/${placeId}`).set('Cookie', owner.cookie);
    const days = (await api().get(`/api/v1/trips/${trip.id}/days`).set('Cookie', owner.cookie)).body as {
      id: string;
    }[];
    await api()
      .post(`/api/v1/trips/${trip.id}/stops`)
      .set('Cookie', owner.cookie)
      .send({ dayId: days[0]?.id, placeId });
    const mine = await api().get(`/api/v1/trips/${trip.id}/places`).set('Cookie', owner.cookie);
    expect(mine.body.map((item: { id: string }) => item.id)).toEqual([placeId]);
    const stranger = await signUp();
    expect((await api().get(`/api/v1/trips/${trip.id}/places`).set('Cookie', stranger.cookie)).status).toBe(
      404,
    );
  });

  it('sorts Google types into Doka categories', () => {
    expect(categoryOf(['khmer_restaurant'])).toBe('food');
    expect(categoryOf(['buddhist_temple', 'tourist_attraction'])).toBe('landmark');
    expect(categoryOf(['', 'national_park'])).toBe('nature');
    expect(categoryOf(['observation_deck'])).toBe('viewpoint');
    expect(categoryOf(['lodging'])).toBe('other');
  });
});

describe('TomTom places', () => {
  const entity = 'Ix6uaWWvsvHsE7WSKBgkZA';
  const market = {
    id: entity,
    poi: { name: 'Kep Crab Market', classifications: [{ code: 'MARKET' }] },
    address: { freeformAddress: 'Kep, Cambodia', municipality: 'Kep' },
    position: { lat: 10.4833, lon: 104.3167 },
  };

  it('searches TomTom when it is the provider and tags its ids', async () => {
    env.PLACES_PROVIDER = 'tomtom';
    const { cookie } = await signUp();
    google.mockReturnValue({
      body: { results: [market, { id: 'street', address: { freeformAddress: 'Road' } }] },
    });
    const response = await api()
      .get('/api/v1/places/search?q=crab&lat=10.48&lng=104.31&countries=KH,TH')
      .set('Cookie', cookie);
    expect(response.body).toEqual([
      { id: `tomtom:${entity}`, name: 'Kep Crab Market', address: 'Kep, Cambodia' },
    ]);
    const url = new URL(google.mock.calls[0]?.[0] as string);
    expect(url.pathname).toBe('/search/2/search/crab.json');
    expect(url.searchParams.get('typeahead')).toBe('true');
    expect(url.searchParams.get('lat')).toBe('10.48');
    expect(url.searchParams.get('countrySet')).toBe('KH,TH');
    expect(url.searchParams.get('radius')).toBeNull();
    expect(url.searchParams.get('key')).toBe('tomtom-test-key');
    expect(JSON.stringify(response.body)).not.toContain('tomtom-test-key');
  });

  it('loads TomTom place details by id, even after switching the provider to Google', async () => {
    const { cookie } = await signUp();
    google.mockReturnValue({ body: { results: [market] } });
    const response = await api().get(`/api/v1/places/tomtom:${entity}`).set('Cookie', cookie);
    expect(response.body).toEqual({
      id: `tomtom:${entity}`,
      name: 'Kep Crab Market',
      city: 'Kep',
      category: 'shopping',
      lat: 10.4833,
      lng: 104.3167,
      radius: 100,
    });
    const url = new URL(google.mock.calls[0]?.[0] as string);
    expect(url.pathname).toBe('/search/2/place.json');
    expect(url.searchParams.get('entityId')).toBe(entity);
  });

  it('answers 404 when TomTom has no such place', async () => {
    const { cookie } = await signUp();
    google.mockReturnValue({ body: { results: [] } });
    expect((await api().get(`/api/v1/places/tomtom:${entity}`).set('Cookie', cookie)).status).toBe(404);
  });

  it('maps TomTom codes to Doka categories', () => {
    expect(categoryOf(['RESTAURANT'])).toBe('food');
    expect(categoryOf(['IMPORTANT_TOURIST_ATTRACTION'])).toBe('landmark');
    expect(categoryOf(['SCENIC_PANORAMIC_VIEW'])).toBe('viewpoint');
    expect(categoryOf(['BEACH'])).toBe('nature');
  });
});
