import { AppError } from '../../errors.js';

const hosts = new Set([
  'maps.app.goo.gl',
  'goo.gl',
  'www.google.com',
  'google.com',
  'maps.google.com',
  'consent.google.com',
]);

const hops = 5;

const allowed = (url: URL) => url.protocol === 'https:' && hosts.has(url.hostname);

export async function openLink(link: string) {
  let url = new URL(link);
  for (let hop = 0; hop < hops; hop += 1) {
    if (!allowed(url)) break;
    const response = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(5000) });
    const next = response.headers.get('location');
    if (response.status < 300 || response.status >= 400 || !next) return { url: url.toString() };
    url = new URL(next, url);
  }
  if (allowed(url)) return { url: url.toString() };
  throw new AppError(422, 'bad_link', 'That link doesn’t lead to a Google Maps place');
}
