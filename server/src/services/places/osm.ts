import pThrottle from 'p-throttle';

import { env } from '../../env.js';
import type { Near } from './provider.js';

type Hit = { name?: string; display_name: string; lat: string; lon: string };

const box = 0.3;

const gate = pThrottle({ limit: 1, interval: 1100 });

const ask = gate(async (params: URLSearchParams) => {
  const response = await fetch(`${env.NOMINATIM_URL}/search?${params}`, {
    headers: { 'User-Agent': 'DokaTrip/1.0 (trip planner)', 'Accept-Language': 'en' },
    signal: AbortSignal.timeout(5000),
  });
  return response.ok ? ((await response.json()) as Hit[]) : [];
});

export async function lookup(name: string, near: Near) {
  const params = new URLSearchParams({
    q: name,
    format: 'jsonv2',
    limit: '5',
    bounded: '1',
    viewbox: [near.lng - box, near.lat + box, near.lng + box, near.lat - box].join(','),
    ...(near.countries?.length ? { countrycodes: near.countries.join(',').toLowerCase() } : {}),
  });
  const hits = await ask(params);
  return hits.map((hit) => ({
    name: hit.name || hit.display_name,
    lat: Number(hit.lat),
    lng: Number(hit.lon),
  }));
}
