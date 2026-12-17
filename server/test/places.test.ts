import { randomUUID } from 'node:crypto';

import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { categoryOf } from '../src/services/places/index.js';
import { api, createTrip, joinTrip, sampleTrip, signUp } from './helpers.js';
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

const reverse = {
  address: {
    road: 'Street 33',
    village: 'Sangkat Kampong Kandal',
    county: 'Krong Kampot',
    city: 'Kampot',
    state: 'Kampot',
    postcode: '070201',
    country_code: 'kh',
  },
};

const streetParts = {
  street: 'Street 33',
  commune: 'Sangkat Kampong Kandal',
  district: 'Krong Kampot',
  postcode: '070201',
};

const kampotAddress = {
  street: 'Street 33',
  commune: 'Sangkat Kampong Kandal',
  district: 'Krong Kampot',
  city: 'Kampot',
  province: 'Kampot',
  postcode: '070201',
  country: 'KH',
};

beforeEach(async () => {
  google.mockReset();
  await db.delete(place);
  await db.delete(placesUsage);
  vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
    const url = String(input);
    if (url.startsWith(env.NOMINATIM_URL)) {
      return Promise.resolve(new Response(JSON.stringify(url.includes('/reverse?') ? reverse : [])));
    }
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
      ...streetParts,
      id: placeId,
      name: 'Kep Crab Market',
      city: 'Kep',
      category: 'market',
      lat: 10.4833,
      lng: 104.3167,
      radius: 120,
      address: 'Kep',
      tags: ['market', 'point_of_interest'],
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
    expect(categoryOf(['buddhist_temple', 'tourist_attraction'])).toBe('temple');
    expect(categoryOf(['tourist_attraction'])).toBe('landmark');
    expect(categoryOf(['', 'national_park'])).toBe('nature');
    expect(categoryOf(['observation_deck'])).toBe('viewpoint');
    expect(categoryOf(['lodging'])).toBe('stay');
    expect(categoryOf(['coffee_shop', 'restaurant'])).toBe('cafe');
    expect(categoryOf(['atm'])).toBe('money');
    expect(categoryOf(['pharmacy'])).toBe('health');
    expect(categoryOf(['police'])).toBe('other');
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
      {
        id: `tomtom:${entity}`,
        name: 'Kep Crab Market',
        address: 'Kep, Cambodia',
        lat: 10.4833,
        lng: 104.3167,
      },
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
    const detailed = {
      ...market,
      poi: { ...market.poi, phone: '+855 12 345 678', url: 'kepcrabmarket.com', categories: ['market'] },
      address: { ...market.address, countrySubdivisionName: 'Kep', countryCode: 'KH' },
      openingHours: {
        timeRanges: [
          {
            startTime: { date: '2026-12-18', hour: 6, minute: 0 },
            endTime: { date: '2026-12-18', hour: 18, minute: 30 },
          },
          {
            startTime: { date: '2026-12-19', hour: 6, minute: 0 },
            endTime: { date: '2026-12-19', hour: 12, minute: 0 },
          },
        ],
      },
    };
    google.mockReturnValue({ body: { results: [detailed] } });
    const response = await api().get(`/api/v1/places/tomtom:${entity}`).set('Cookie', cookie);
    expect(response.body).toEqual({
      ...streetParts,
      id: `tomtom:${entity}`,
      name: 'Kep Crab Market',
      city: 'Kep',
      category: 'market',
      lat: 10.4833,
      lng: 104.3167,
      radius: 120,
      address: 'Kep, Cambodia',
      province: 'Kep',
      country: 'KH',
      phone: '+855 12 345 678',
      website: 'https://kepcrabmarket.com',
      hours: ['Fri 06:00–18:30', 'Sat 06:00–12:00'],
      tags: ['market'],
    });
    const [row] = await db
      .select()
      .from(place)
      .where(eq(place.id, `tomtom:${entity}`));
    expect(row).toMatchObject({
      phone: '+855 12 345 678',
      country: 'KH',
      hours: ['Fri 06:00–18:30', 'Sat 06:00–12:00'],
    });
    const url = new URL(google.mock.calls[0]?.[0] as string);
    expect(url.pathname).toBe('/search/2/place.json');
    expect(url.searchParams.get('entityId')).toBe(entity);
    expect(url.searchParams.get('openingHours')).toBe('nextSevenDays');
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
    expect(categoryOf(['BEACH'])).toBe('beach');
    expect(categoryOf(['HOTEL_MOTEL'])).toBe('stay');
    expect(categoryOf(['PETROL_STATION'])).toBe('fuel');
    expect(categoryOf(['NIGHTLIFE'])).toBe('bar');
  });
});

const kep = { lat: 10.4833, lng: 104.3167 };
const stall = { name: 'Kep Crab Market', category: 'food', city: 'Kep', ...kep };

const add = (cookie: string[], body: Record<string, unknown> = stall) =>
  api().post('/api/v1/places').set('Cookie', cookie).send(body);

async function planIn(cookie: string[], placeId: string) {
  const trip = await createTrip(cookie, sampleTrip({ name: `Trip ${randomUUID().slice(0, 4)}` }));
  const days = (await api().get(`/api/v1/trips/${trip.id}/days`).set('Cookie', cookie)).body as {
    id: string;
  }[];
  await api()
    .post(`/api/v1/trips/${trip.id}/stops`)
    .set('Cookie', cookie)
    .send({ dayId: days[0]?.id, placeId });
  return trip;
}

describe('traveller places', () => {
  beforeEach(() => {
    env.PLACES_PROVIDER = 'tomtom';
    google.mockReturnValue({ body: { results: [] } });
  });

  it('needs a session', async () => {
    expect((await api().post('/api/v1/places').send(stall)).status).toBe(401);
    expect((await api().get('/api/v1/places/nearby?lat=1&lng=1')).status).toBe(401);
  });

  it('adds a private place with a doka id, once per id', async () => {
    const { cookie } = await signUp();
    const id = randomUUID();
    const first = await add(cookie, { ...stall, id });
    expect(first.status).toBe(201);
    expect(first.body).toEqual({ id: `doka:${id}`, ...stall, ...kampotAddress, city: 'Kep', radius: 50 });
    expect((await add(cookie, { ...stall, id })).body.id).toBe(`doka:${id}`);
    const other = await signUp();
    expect((await add(other.cookie, { ...stall, id })).status).toBe(409);
  });

  it('keeps the details a traveller could give, like a shared Google Maps link', async () => {
    const { cookie } = await signUp();
    const link = 'https://maps.app.goo.gl/CXFeVLE7Lq52uoz58';
    const response = await add(cookie, {
      ...stall,
      name: 'Monyda boutique',
      address: 'Kampot',
      province: 'Kampot',
      country: 'KH',
      phone: '+855 12 000 111',
      website: 'https://monyda.example',
      link,
    });
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ name: 'Monyda boutique', country: 'KH', province: 'Kampot', link });
    expect((await add(cookie, { ...stall, website: 'javascript:alert(1)' })).status).toBe(400);
    expect((await add(cookie, { ...stall, link: 'https://evil.example/maps/x' })).status).toBe(400);
    expect((await add(cookie, { ...stall, country: 'Cambodia' })).status).toBe(400);
  });

  it('rejects bad input', async () => {
    const { cookie } = await signUp();
    expect((await add(cookie, { ...stall, category: 'casino' })).status).toBe(400);
    expect((await add(cookie, { ...stall, name: 'K' })).status).toBe(400);
    expect((await add(cookie, { ...stall, lat: 120 })).status).toBe(400);
    expect((await add(cookie, { ...stall, status: 'public' })).status).toBe(400);
  });

  it('shows a private place to its maker and their trip mates only, then to everyone once two trips use it', async () => {
    const maker = await signUp();
    const created = (await add(maker.cookie)).body as { id: string };
    const stranger = await signUp();
    const path = `/api/v1/places/${created.id}`;
    expect((await api().get(path).set('Cookie', maker.cookie)).status).toBe(200);
    expect((await api().get(path).set('Cookie', stranger.cookie)).status).toBe(404);

    const trip = await planIn(maker.cookie, created.id);
    const mate = await signUp();
    await joinTrip(mate.cookie, trip.inviteCode);
    expect((await api().get(path).set('Cookie', mate.cookie)).status).toBe(200);
    expect((await api().get(path).set('Cookie', stranger.cookie)).status).toBe(404);

    await planIn(mate.cookie, created.id);
    expect((await api().get(path).set('Cookie', stranger.cookie)).status).toBe(200);
  });

  it('looks up the full address at a spot', async () => {
    const { cookie } = await signUp();
    const response = await api().get('/api/v1/places/address?lat=10.61&lng=104.18').set('Cookie', cookie);
    expect(response.status).toBe(200);
    expect(response.body).toEqual(kampotAddress);
    expect((await api().get('/api/v1/places/address?lat=99&lng=104').set('Cookie', cookie)).status).toBe(400);
    expect((await api().get('/api/v1/places/address?lat=10.61&lng=104.18')).status).toBe(401);
  });

  it('fills the street, commune, district and postal code of a new place', async () => {
    const { cookie } = await signUp();
    const response = await add(cookie, { ...stall, city: undefined });
    expect(response.body).toMatchObject({ ...kampotAddress, city: 'Kampot' });
  });

  it('keeps the address parts a traveller sends without looking them up', async () => {
    const { cookie } = await signUp();
    const response = await add(cookie, { ...stall, street: 'Riverside Road', district: 'Krong Kep' });
    expect(response.body).toMatchObject({ street: 'Riverside Road', district: 'Krong Kep' });
    expect(response.body.postcode).toBeUndefined();
  });

  it('lists traveller places first in search, without the same name twice', async () => {
    const { cookie } = await signUp();
    const created = (await add(cookie)).body as { id: string };
    google.mockReturnValue({
      body: {
        results: [
          { id: 'a1', poi: { name: 'Kep Crab Market' }, address: { freeformAddress: 'Kep' } },
          { id: 'b2', poi: { name: 'Crab House' }, address: { freeformAddress: 'Kep' } },
        ],
      },
    });
    const response = await api()
      .get('/api/v1/places/search?q=crab&lat=10.48&lng=104.31')
      .set('Cookie', cookie);
    expect(response.body).toEqual([
      {
        id: created.id,
        name: 'Kep Crab Market',
        address: 'Street 33, Sangkat Kampong Kandal, Krong Kampot, Kep, Kampot',
        ...kep,
      },
      { id: 'tomtom:b2', name: 'Crab House', address: 'Kep' },
    ]);
  });

  it('finds a similar place nearby before adding a duplicate', async () => {
    const { cookie } = await signUp();
    await add(cookie);
    const close = await api()
      .get(`/api/v1/places/similar?name=kep stall markets&lat=${kep.lat + 0.0005}&lng=${kep.lng}`)
      .set('Cookie', cookie);
    expect(close.body.map((item: { name: string }) => item.name)).toEqual(['Kep Crab Market']);
    const far = await api()
      .get(`/api/v1/places/similar?name=kep stall market&lat=${kep.lat + 0.05}&lng=${kep.lng}`)
      .set('Cookie', cookie);
    expect(far.body).toEqual([]);
    const sameSpot = await api()
      .get(`/api/v1/places/similar?name=Sunset Bungalows&lat=${kep.lat + 0.0001}&lng=${kep.lng}`)
      .set('Cookie', cookie);
    expect(sameSpot.body.map((item: { name: string }) => item.name)).toEqual(['Kep Crab Market']);
    const nextDoor = await api()
      .get(`/api/v1/places/similar?name=Sunset Bungalows&lat=${kep.lat + 0.0005}&lng=${kep.lng}`)
      .set('Cookie', cookie);
    expect(nextDoor.body).toEqual([]);
  });

  it('lists what is around a map pin, nearest first', async () => {
    const { cookie } = await signUp();
    const created = (await add(cookie)).body as { id: string };
    google.mockReturnValue({
      body: {
        results: [
          {
            id: 'far',
            dist: 120.4,
            poi: { name: 'Sea Breeze Guesthouse' },
            address: { freeformAddress: 'Kep' },
          },
          { id: 'near', dist: 35.2, poi: { name: 'Crab Stall 7' }, address: { freeformAddress: 'Kep' } },
        ],
      },
    });
    const response = await api()
      .get(`/api/v1/places/nearby?lat=${kep.lat}&lng=${kep.lng}`)
      .set('Cookie', cookie);
    expect(response.body).toEqual([
      {
        id: created.id,
        name: 'Kep Crab Market',
        address: 'Street 33, Sangkat Kampong Kandal, Krong Kampot, Kep, Kampot',
        distance: 0,
        ...kep,
      },
      { id: 'tomtom:near', name: 'Crab Stall 7', address: 'Kep', distance: 35 },
      { id: 'tomtom:far', name: 'Sea Breeze Guesthouse', address: 'Kep', distance: 120 },
    ]);
    const url = new URL(google.mock.calls[0]?.[0] as string);
    expect(url.pathname).toBe('/search/2/nearbySearch/.json');
    expect(url.searchParams.get('radius')).toBe('150');
  });

  it('looks further around the pin when asked, within the allowed sizes', async () => {
    const { cookie } = await signUp();
    await add(cookie);
    const near = (radius: string | number) =>
      api()
        .get('/api/v1/places/nearby')
        .query({ lat: kep.lat + 0.004, lng: kep.lng, radius })
        .set('Cookie', cookie);
    google.mockReturnValue({ body: { results: [] } });
    expect((await near(150)).body).toEqual([]);
    const wide = await near(1000);
    expect(wide.status).toBe(200);
    expect(wide.body.map((item: { name: string }) => item.name)).toEqual(['Kep Crab Market']);
    expect(new URL(google.mock.calls.at(-1)?.[0] as string).searchParams.get('radius')).toBe('1000');
    expect((await near(700)).status).toBe(400);
  });

  it('lists saved places around you from the database only, hiding other people’s private ones', async () => {
    const maker = await signUp();
    const stranger = await signUp();
    const created = (await add(maker.cookie)).body as { id: string };
    const around = (cookie: string[], query: Record<string, string | number> = kep) =>
      api().get('/api/v1/places/around').query(query).set('Cookie', cookie);
    const mine = await around(maker.cookie);
    expect(mine.status).toBe(200);
    expect(mine.body.map((item: { id: string }) => item.id)).toEqual([created.id]);
    expect(mine.body[0]).toMatchObject({ name: 'Kep Crab Market', lat: kep.lat, lng: kep.lng });
    expect((await around(stranger.cookie)).body).toEqual([]);
    expect((await around(maker.cookie, { lat: 11.56, lng: 104.92 })).body).toEqual([]);
    expect((await around(maker.cookie, { lat: 200, lng: 0 })).status).toBe(400);
    expect((await api().get('/api/v1/places/around').query(kep)).status).toBe(401);
    expect(google).not.toHaveBeenCalled();
  });

  it('hides a place after 3 reports from different travellers', async () => {
    const maker = await signUp();
    const created = (await add(maker.cookie)).body as { id: string };
    await planIn(maker.cookie, created.id);
    await planIn(maker.cookie, created.id);
    const path = `/api/v1/places/${created.id}`;
    for (let index = 0; index < 3; index += 1) {
      const reporter = await signUp();
      const response = await api()
        .post(`${path}/report`)
        .set('Cookie', reporter.cookie)
        .send({ reason: 'not_real' });
      expect(response.status).toBe(204);
    }
    expect((await api().get(path).set('Cookie', maker.cookie)).status).toBe(404);
    const bad = await api().post(`${path}/report`).set('Cookie', maker.cookie).send({ reason: 'ugly' });
    expect(bad.status).toBe(400);
    const provider = await api()
      .post('/api/v1/places/tomtom:abcdefghij/report')
      .set('Cookie', maker.cookie)
      .send({ reason: 'closed' });
    expect(provider.status).toBe(422);
  });

  it('limits how many places one account adds a day', async () => {
    env.PLACES_ADD_DAILY = 2;
    const { cookie } = await signUp();
    const statuses = [];
    for (let index = 0; index < 3; index += 1) {
      statuses.push((await add(cookie, { ...stall, name: `Stall ${index}` })).status);
    }
    env.PLACES_ADD_DAILY = 10;
    expect(statuses).toEqual([201, 201, 429]);
  });
});
