import { and, count, eq, exists, isNull, like, lt, notExists, or, sql } from 'drizzle-orm';

import { db } from '../db/client.js';
import { place, stop } from '../db/schema.js';
import { radii } from '../services/places/index.js';
import { readPlaces, type Open } from './read.js';
import { nearestTown, townsIn } from './towns.js';

const batch = 500;

const enough = 0.5;

const fromOsm = like(place.id, 'osm:%');

const copied = [
  'name',
  'city',
  'category',
  'location',
  'radius',
  'street',
  'village',
  'commune',
  'district',
  'province',
  'postcode',
  'country',
  'phone',
  'website',
  'hours',
  'tags',
  'refreshedAt',
  'seenAt',
] as const;

const fromExcluded = Object.fromEntries(copied.map((key) => [key, sql.raw(`excluded.${place[key].name}`)]));

export async function importPlaces(open: Open, country: string, now = new Date()) {
  const found = await readPlaces(open);
  const towns = townsIn(country);
  const rows = found.map(({ id, lat, lng, city, province, ...fields }) => {
    const town = nearestTown(towns, { lat, lng });
    return {
      ...fields,
      id,
      city: city ?? town?.name ?? '',
      province: province ?? town?.province,
      country,
      location: { x: lng, y: lat },
      radius: radii[fields.category],
      status: 'public' as const,
      refreshedAt: now,
      seenAt: now,
    };
  });
  const [before] = await db
    .select({ total: count() })
    .from(place)
    .where(and(fromOsm, eq(place.country, country)));
  if (rows.length < (before?.total ?? 0) * enough) {
    throw new Error(`Only ${rows.length} places read, expected about ${before?.total}; nothing changed`);
  }
  await db.transaction(async (tx) => {
    for (let start = 0; start < rows.length; start += batch) {
      await tx
        .insert(place)
        .values(rows.slice(start, start + batch))
        .onConflictDoUpdate({ target: place.id, set: fromExcluded });
    }
    const gone = and(fromOsm, eq(place.country, country), or(isNull(place.seenAt), lt(place.seenAt, now)));
    const used = tx.select({ id: stop.id }).from(stop).where(eq(stop.placeId, place.id));
    await tx.delete(place).where(and(gone, notExists(used)));
    await tx
      .update(place)
      .set({ status: 'hidden' })
      .where(and(gone, exists(used)));
  });
  return rows.length;
}
