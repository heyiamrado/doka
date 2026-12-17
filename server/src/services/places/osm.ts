import pThrottle from 'p-throttle';

import { env } from '../../env.js';
import type { Near } from './provider.js';

type Hit = { name?: string; display_name: string; lat: string; lon: string };

type Parts = Partial<
  Record<
    | 'house_number'
    | 'road'
    | 'hamlet'
    | 'village'
    | 'suburb'
    | 'quarter'
    | 'city_district'
    | 'county'
    | 'municipality'
    | 'town'
    | 'city'
    | 'state'
    | 'postcode'
    | 'country_code',
    string
  >
>;

export type Address = {
  street?: string;
  village?: string;
  commune?: string;
  district?: string;
  city?: string;
  province?: string;
  postcode?: string;
  country?: string;
};

const box = 0.3;

const commune = /^(sangkat|khum)\b/i;

const district = /^(khan|srok|krong)\b/i;

const gate = pThrottle({ limit: 1, interval: 1100 });

const ask = gate(async (path: string, params: URLSearchParams) => {
  const response = await fetch(`${env.NOMINATIM_URL}/${path}?${params}`, {
    headers: { 'User-Agent': 'DokaTrip/1.0 (trip planner)', 'Accept-Language': 'en' },
    signal: AbortSignal.timeout(5000),
  });
  return response.ok ? ((await response.json()) as unknown) : undefined;
});

const first = (...values: (string | undefined)[]) => values.find(Boolean);

const when = (value: string | undefined, pattern: RegExp, matches: boolean) =>
  value && pattern.test(value) === matches ? value : undefined;

export async function lookup(name: string, near: Near) {
  const params = new URLSearchParams({
    q: name,
    format: 'jsonv2',
    limit: '5',
    bounded: '1',
    viewbox: [near.lng - box, near.lat + box, near.lng + box, near.lat - box].join(','),
    ...(near.countries?.length ? { countrycodes: near.countries.join(',').toLowerCase() } : {}),
  });
  const hits = ((await ask('search', params)) ?? []) as Hit[];
  return hits.map((hit) => ({
    name: hit.name || hit.display_name,
    lat: Number(hit.lat),
    lng: Number(hit.lon),
  }));
}

export async function address(spot: Near): Promise<Address> {
  const params = new URLSearchParams({
    lat: String(spot.lat),
    lon: String(spot.lng),
    format: 'jsonv2',
    zoom: '18',
    addressdetails: '1',
  });
  const found = (await ask('reverse', params)) as { address?: Parts } | undefined;
  const parts = found?.address ?? {};
  const village = first(parts.hamlet, parts.village);
  const fields: Address = {
    street: parts.road ? [parts.house_number, parts.road].filter(Boolean).join(' ') : undefined,
    village: when(village, commune, false),
    commune: first(parts.suburb, parts.quarter, when(village, commune, true)),
    district: first(parts.city_district, parts.county, when(parts.town, district, true), parts.municipality),
    city: first(parts.city, when(parts.town, district, false)),
    province: parts.state,
    postcode: parts.postcode,
    country: parts.country_code?.toUpperCase(),
  };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value)) as Address;
}
