import { OpenLocationCode } from 'open-location-code';

import { AppError } from '../../errors.js';
import * as destinations from '../destinations.js';
import { findByName } from './index.js';

const hosts = new Set([
  'maps.app.goo.gl',
  'goo.gl',
  'www.google.com',
  'google.com',
  'maps.google.com',
  'consent.google.com',
]);

const hops = 5;

const codes = new OpenLocationCode();

const plusCode = /^([23456789CFGHJMPQRVWX]{2,8}\+[23456789CFGHJMPQRVWX]{0,3})\s*/i;

export type LinkPlace = {
  name?: string;
  address?: string;
  lat: number;
  lng: number;
  isExact: boolean;
  country?: string;
};

const allowed = (url: URL) => url.protocol === 'https:' && hosts.has(url.hostname);

const decode = (text: string) => {
  try {
    return decodeURIComponent(text);
  } catch {
    return text;
  }
};

const rank = { city: 0, province: 1, country: 2 };

const nearest = (parts: string[]) => {
  for (const part of [...parts].reverse()) {
    const found = destinations
      .search(part)
      .filter((item) => item.name.toLowerCase() === part.toLowerCase())
      .sort((a, b) => rank[a.kind] - rank[b.kind])[0];
    if (found) return found;
  }
  return undefined;
};

export function readPlace(url: string, near?: { lat: number; lng: number }): LinkPlace | undefined {
  const segment = /\/maps\/place\/([^/?]+)/.exec(url)?.[1];
  if (!segment) return undefined;
  const parts = segment
    .split('+')
    .map((piece) => decode(piece))
    .join(' ')
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
  const [first = '', ...rest] = parts;
  const code = plusCode.exec(first)?.[1]?.toUpperCase();
  const name = (code ? first.slice(plusCode.exec(first)?.[0].length) : first).trim() || undefined;
  const address = rest.length ? [name, ...rest].filter(Boolean).join(', ') : undefined;
  const area = nearest(rest.length ? rest : parts);
  const extra = {
    ...(name ? { name } : {}),
    ...(address ? { address } : {}),
    ...(area ? { country: area.code } : {}),
  };
  if (code && codes.isValid(code)) {
    const base = area ?? near;
    const full = codes.isFull(code) ? code : base && codes.recoverNearest(code, base.lat, base.lng);
    if (full) {
      const spot = codes.decode(full);
      return { ...extra, lat: spot.latitudeCenter, lng: spot.longitudeCenter, isExact: true };
    }
  }
  const start = area ?? near;
  return start ? { ...extra, lat: start.lat, lng: start.lng, isExact: false } : undefined;
}

const isShort = (url: URL) => url.hostname === 'maps.app.goo.gl' || url.hostname === 'goo.gl';

async function follow(link: string) {
  let url = new URL(link);
  for (let hop = 0; hop < hops; hop += 1) {
    if (!allowed(url) || url.pathname.startsWith('/maps/place/')) break;
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
    const next = response.headers.get('location');
    if (response.status < 300 || response.status >= 400 || !next) break;
    url = new URL(next, url);
  }
  return url;
}

export async function openLink(userId: string, link: string, near?: { lat: number; lng: number }) {
  let url = await follow(link);
  if (isShort(url)) url = await follow(link);
  if (!allowed(url)) throw new AppError(422, 'bad_link', 'That link doesn’t lead to a Google Maps place');
  if (isShort(url))
    throw new AppError(502, 'link_unavailable', 'Google Maps didn’t open that link, try again');
  const place = readPlace(url.toString(), near);
  if (!place || place.isExact || !place.name) return { url: url.toString(), ...(place ? { place } : {}) };
  const found = await findByName(userId, place.name, {
    lat: place.lat,
    lng: place.lng,
    ...(place.country ? { countries: [place.country] } : {}),
  }).catch(() => undefined);
  return { url: url.toString(), place: found ? { ...place, ...found, isExact: true } : place };
}
