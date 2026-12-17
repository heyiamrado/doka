import { env } from '../../env.js';
import { AppError, notFound } from '../../errors.js';
import { categoryOf, type Provider } from './provider.js';

type Moment = { date: string; hour: number; minute: number };

type Result = {
  id: string;
  dist?: number;
  poi?: {
    name: string;
    phone?: string;
    url?: string;
    categories?: string[];
    classifications?: { code: string }[];
  };
  address?: {
    freeformAddress?: string;
    municipality?: string;
    countrySubdivision?: string;
    countrySubdivisionName?: string;
    countryCode?: string;
  };
  position?: { lat: number; lon: number };
  openingHours?: { timeRanges?: { startTime: Moment; endTime: Moment }[] };
};

const clock = ({ hour, minute }: Moment) =>
  `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

const weekday = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', timeZone: 'UTC' });

export const hoursOf = (ranges: { startTime: Moment; endTime: Moment }[] = []) => {
  const days = new Map<string, string[]>();
  for (const { startTime, endTime } of ranges) {
    const day = weekday(startTime.date);
    days.set(day, [...(days.get(day) ?? []), `${clock(startTime)}–${clock(endTime)}`]);
  }
  return [...days].map(([day, times]) => `${day} ${[...new Set(times)].join(', ')}`);
};

const website = (url?: string) => (url ? (/^https?:\/\//.test(url) ? url : `https://${url}`) : undefined);

const base = 'https://api.tomtom.com/search/2';

export const prefix = 'tomtom:';

async function call(path: string, query: Record<string, string>) {
  if (!env.TOMTOM_KEY) throw new AppError(503, 'places_off', 'Place search is not set up');
  const params = new URLSearchParams({ ...query, key: env.TOMTOM_KEY, language: 'en-GB' });
  const response = await fetch(`${base}${path}?${params}`);
  if (response.status === 404 || response.status === 400) throw notFound('Place not found');
  if (!response.ok) throw new AppError(502, 'places_unavailable', 'Place search is unavailable right now');
  return ((await response.json()) as { results?: Result[] }).results ?? [];
}

export const tomtom: Provider = {
  async search(input, _session, near) {
    const results = await call(`/search/${encodeURIComponent(input)}.json`, {
      typeahead: 'true',
      limit: '5',
      idxSet: 'POI',
      ...(near ? { lat: String(near.lat), lon: String(near.lng) } : {}),
      ...(near?.countries ? { countrySet: near.countries.join(',') } : {}),
    });
    return results.flatMap((result) =>
      result.poi
        ? [
            {
              id: `${prefix}${result.id}`,
              name: result.poi.name,
              address: result.address?.freeformAddress ?? '',
              ...(result.position ? { lat: result.position.lat, lng: result.position.lon } : {}),
            },
          ]
        : [],
    );
  },

  async nearby(spot, radius) {
    const results = await call('/nearbySearch/.json', {
      lat: String(spot.lat),
      lon: String(spot.lng),
      radius: String(radius),
      limit: '10',
    });
    return results.flatMap((result) =>
      result.poi
        ? [
            {
              id: `${prefix}${result.id}`,
              name: result.poi.name,
              address: result.address?.freeformAddress ?? '',
              distance: Math.round(result.dist ?? 0),
              ...(result.position ? { lat: result.position.lat, lng: result.position.lon } : {}),
            },
          ]
        : [],
    );
  },

  async details(id) {
    const [found] = await call('/place.json', {
      entityId: id.slice(prefix.length),
      openingHours: 'nextSevenDays',
    });
    if (!found?.poi || !found.position) throw notFound('Place not found');
    return {
      name: found.poi.name,
      city:
        found.address?.municipality ??
        found.address?.countrySubdivision ??
        found.address?.freeformAddress ??
        '',
      category: categoryOf((found.poi.classifications ?? []).map((item) => item.code)),
      lat: found.position.lat,
      lng: found.position.lon,
      address: found.address?.freeformAddress,
      province: found.address?.countrySubdivisionName ?? found.address?.countrySubdivision,
      country: found.address?.countryCode,
      phone: found.poi.phone,
      website: website(found.poi.url),
      hours: found.openingHours?.timeRanges?.length ? hoursOf(found.openingHours.timeRanges) : undefined,
      tags: found.poi.categories ?? [],
    };
  },
};
