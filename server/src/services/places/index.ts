import { and, eq, gt, inArray, sql } from 'drizzle-orm';

import { db } from '../../db/client.js';
import { place, placesUsage, stop } from '../../db/schema.js';
import { env } from '../../env.js';
import { AppError, notFound } from '../../errors.js';
import { google } from './google.js';
import type { Category, Near } from './provider.js';
import { prefix, tomtom } from './tomtom.js';

export { categoryOf } from './provider.js';

type Row = typeof place.$inferSelect;

const freshFor = 30 * 24 * 60 * 60_000;

const radii: Record<Category, number> = {
  nature: 200,
  landmark: 120,
  viewpoint: 120,
  museum: 100,
  shopping: 100,
  food: 50,
  other: 80,
};

const providerFor = (id: string) => (id.startsWith(prefix) ? tomtom : google);

const searcher = () => (env.PLACES_PROVIDER === 'tomtom' ? tomtom : google);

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

export async function search(input: string, session?: string, near?: Near) {
  await spend('search', env.PLACES_SEARCH_DAILY);
  return searcher().search(input, session, near);
}

async function refresh(id: string, session?: string) {
  await spend('details', env.PLACES_DETAILS_DAILY);
  const { lat, lng, ...found } = await providerFor(id).details(id, session);
  const values = {
    ...found,
    location: { x: lng, y: lat },
    radius: radii[found.category],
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
