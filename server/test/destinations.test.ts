import { describe, expect, it } from 'vitest';

import { api, signUp } from './helpers.js';

const list = (query: Record<string, string>, cookie: string[] = []) =>
  api().get('/api/v1/destinations').query(query).set('Cookie', cookie);

describe('destinations', () => {
  it('finds countries, provinces and cities, best match first', async () => {
    const { cookie } = await signUp();
    const response = await list({ q: 'kampot' }, cookie);
    expect(response.status).toBe(200);
    expect(response.body[0]).toMatchObject({
      id: 'KH-7',
      kind: 'province',
      name: 'Kampot',
      label: 'Kampot, Cambodia',
      code: 'KH',
      flag: '🇰🇭',
      currency: 'USD',
    });
    expect(response.body.some((item: { kind: string }) => item.kind === 'city')).toBe(true);
  });

  it('matches a saved label like “Kep, Cambodia” and countries ahead of places', async () => {
    const { cookie } = await signUp();
    const kep = await list({ q: 'Kep, Cambodia' }, cookie);
    expect(kep.body[0]).toMatchObject({ name: 'Kep', code: 'KH' });
    const japan = await list({ q: 'japan' }, cookie);
    expect(japan.body[0]).toMatchObject({ id: 'JP', kind: 'country', currency: 'JPY' });
  });

  it('lists the provinces of a country and the cities of a province', async () => {
    const { cookie } = await signUp();
    const provinces = await list({ country: 'KH' }, cookie);
    expect(provinces.status).toBe(200);
    expect(provinces.body.map((item: { name: string }) => item.name)).toEqual(
      expect.arrayContaining(['Kampot', 'Kep', 'Phnom Penh', 'Siem Reap']),
    );
    const cities = await list({ province: 'KH-7' }, cookie);
    expect(cities.status).toBe(200);
    expect(cities.body.length).toBeGreaterThan(0);
    expect(cities.body.every((item: { region: string }) => item.region === 'Kampot')).toBe(true);
  });

  it('rejects a bad or mixed query', async () => {
    const { cookie } = await signUp();
    expect((await list({}, cookie)).status).toBe(400);
    expect((await list({ q: 'kep', country: 'KH' }, cookie)).status).toBe(400);
    expect((await list({ country: 'cambodia' }, cookie)).status).toBe(400);
    expect((await list({ q: 'kep', extra: '1' }, cookie)).status).toBe(400);
  });

  it('needs a signed-in user', async () => {
    expect((await list({ q: 'kep' })).status).toBe(401);
  });
});
