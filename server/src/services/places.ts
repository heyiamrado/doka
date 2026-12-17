import { and, eq, gt, inArray, sql } from 'drizzle-orm';

import { db } from '../db/client.js';
import { place, placesUsage, stop } from '../db/schema.js';
import { env } from '../env.js';
import { AppError, notFound } from '../errors.js';

type Category = (typeof place.$inferSelect)['category'];
type Row = typeof place.$inferSelect;
type Near = { lat: number; lng: number };

type Suggestions = {
  suggestions?: {
    placePrediction?: {
      placeId: string;
      structuredFormat?: { mainText?: { text: string }; secondaryText?: { text: string } };
    };
  }[];
};

type Details = {
  displayName?: { text: string };
  location?: { latitude: number; longitude: number };
  primaryType?: string;
  types?: string[];
  shortFormattedAddress?: string;
  addressComponents?: { longText: string; types: string[] }[];
};

const base = 'https://places.googleapis.com/v1';

const freshFor = 30 * 24 * 60 * 60_000;

const kinds: [Category, string[]][] = [
  ['museum', ['museum', 'art_gallery']],
  ['viewpoint', ['observation_deck']],
  [
    'nature',
    ['park', 'national_park', 'state_park', 'beach', 'hiking_area', 'garden', 'botanical_garden', 'zoo'],
  ],
  ['food', ['restaurant', 'cafe', 'coffee_shop', 'bakery', 'bar', 'food_court', 'meal_takeaway', 'food']],
  ['shopping', ['shopping_mall', 'market', 'store', 'supermarket']],
  [
    'landmark',
    [
      'tourist_attraction',
      'historical_landmark',
      'historical_place',
      'cultural_landmark',
      'monument',
      'place_of_worship',
      'buddhist_temple',
      'hindu_temple',
      'church',
      'mosque',
    ],
  ],
];

const radii: Record<Category, number> = {
  nature: 200,
  landmark: 120,
  viewpoint: 120,
  museum: 100,
  shopping: 100,
  food: 50,
  other: 80,
};

const kindOf = (type: string) => {
  if (type.endsWith('_restaurant')) return 'food';
  if (type.endsWith('_store')) return 'shopping';
  return kinds.find(([, types]) => types.includes(type))?.[0];
};

export const categoryOf = (types: string[]): Category =>
  types.map(kindOf).find((kind) => kind !== undefined) ?? 'other';

const present = (row: Row) => ({
  id: row.id,
  name: row.name,
  city: row.city,
  category: row.category,
  lat: row.location.y,
  lng: row.location.x,
  radius: row.radius,
});

async function spend(kind: 'search' | 'details', limit: number) {
  const [usage] = await db
    .insert(placesUsage)
    .values({ day: sql`current_date`, kind, count: 1 })
    .onConflictDoUpdate({
      target: [placesUsage.day, placesUsage.kind],
      set: { count: sql`${placesUsage.count} + 1` },
    })
    .returning();
  if (!usage || usage.count > limit) {
    throw new AppError(429, 'places_limit', 'Place search is resting for today, try again tomorrow');
  }
}

async function google<T>(path: string, fields: string, init: RequestInit = {}) {
  if (!env.GOOGLE_PLACES_KEY) throw new AppError(503, 'places_off', 'Place search is not set up');
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': env.GOOGLE_PLACES_KEY,
      'X-Goog-FieldMask': fields,
    },
  });
  if (response.status === 404 || response.status === 400) throw notFound('Place not found');
  if (!response.ok) throw new AppError(502, 'places_unavailable', 'Place search is unavailable right now');
  return (await response.json()) as T;
}

export async function search(input: string, session?: string, near?: Near) {
  await spend('search', env.PLACES_SEARCH_DAILY);
  const bias = near
    ? { locationBias: { circle: { center: { latitude: near.lat, longitude: near.lng }, radius: 50_000 } } }
    : {};
  const result = await google<Suggestions>(
    '/places:autocomplete',
    'suggestions.placePrediction.placeId,suggestions.placePrediction.structuredFormat',
    { method: 'POST', body: JSON.stringify({ input, sessionToken: session, languageCode: 'en', ...bias }) },
  );
  return (result.suggestions ?? []).flatMap(({ placePrediction }) =>
    placePrediction
      ? [
          {
            id: placePrediction.placeId,
            name: placePrediction.structuredFormat?.mainText?.text ?? '',
            address: placePrediction.structuredFormat?.secondaryText?.text ?? '',
          },
        ]
      : [],
  );
}

async function refresh(id: string, session?: string) {
  await spend('details', env.PLACES_DETAILS_DAILY);
  const query = new URLSearchParams({ languageCode: 'en', ...(session ? { sessionToken: session } : {}) });
  const found = await google<Details>(
    `/places/${encodeURIComponent(id)}?${query}`,
    'displayName,location,primaryType,types,shortFormattedAddress,addressComponents',
  );
  if (!found.location || !found.displayName) throw notFound('Place not found');
  const city =
    found.addressComponents?.find((part) => part.types.includes('locality'))?.longText ??
    found.addressComponents?.find((part) => part.types.includes('administrative_area_level_1'))?.longText ??
    found.shortFormattedAddress ??
    '';
  const category = categoryOf([found.primaryType ?? '', ...(found.types ?? [])]);
  const values = {
    name: found.displayName.text,
    city,
    category,
    location: { x: found.location.longitude, y: found.location.latitude },
    radius: radii[category],
    refreshedAt: new Date(),
  };
  const [row] = await db
    .insert(place)
    .values({ id, ...values })
    .onConflictDoUpdate({ target: place.id, set: values })
    .returning();
  if (!row) throw notFound('Place not found');
  return row;
}

export async function details(id: string, session?: string) {
  const [cached] = await db
    .select()
    .from(place)
    .where(and(eq(place.id, id), gt(place.refreshedAt, new Date(Date.now() - freshFor))));
  return present(cached ?? (await refresh(id, session)));
}

export async function ofTrip(tripId: string) {
  const used = db.selectDistinct({ id: stop.placeId }).from(stop).where(eq(stop.tripId, tripId));
  const rows = await db.select().from(place).where(inArray(place.id, used)).limit(2000);
  const stale = rows.filter((row) => row.refreshedAt < new Date(Date.now() - freshFor)).slice(0, 20);
  const refreshed = new Map(
    (await Promise.all(stale.map((row) => refresh(row.id).catch(() => row)))).map((row) => [row.id, row]),
  );
  return rows.map((row) => present(refreshed.get(row.id) ?? row));
}
