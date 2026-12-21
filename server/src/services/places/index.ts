import { randomUUID } from 'node:crypto';

import { getDistance } from 'geolib';

import {
  and,
  count,
  countDistinct,
  desc,
  eq,
  exists,
  gt,
  ilike,
  inArray,
  isNull,
  like,
  lt,
  ne,
  notExists,
  notLike,
  or,
  sql,
} from 'drizzle-orm';

import { db } from '../../db/client.js';
import { place, placeReport, placesUsage, stop, tripMember } from '../../db/schema.js';
import { env } from '../../env.js';
import { AppError, notFound } from '../../errors.js';
import { google } from './google.js';
import * as osm from './osm.js';
import type { Category, Extra, Near, Suggestion } from './provider.js';
import { prefix, tomtom } from './tomtom.js';

export { categoryOf } from './provider.js';

type Row = typeof place.$inferSelect;

const freshFor = 30 * 24 * 60 * 60_000;

export const radii: Record<Category, number> = {
  nature: 200,
  beach: 250,
  landmark: 120,
  temple: 120,
  viewpoint: 120,
  market: 120,
  museum: 100,
  shopping: 100,
  activity: 100,
  transport: 100,
  stay: 80,
  other: 80,
  fuel: 60,
  food: 50,
  cafe: 50,
  bar: 50,
  health: 50,
  money: 40,
};

export const travellerPrefix = 'doka:';

const range = 150;

const sameSpot = 25;

export const osmPrefix = 'osm:';

const isTraveller = (id: string) => id.startsWith(travellerPrefix);

const isOwn = (id: string) => isTraveller(id) || id.startsWith(osmPrefix);

const ownRow = or(like(place.id, `${travellerPrefix}%`), like(place.id, `${osmPrefix}%`));

const enough = 3;

const forgetAfter = 30 * 24 * 60 * 60_000;

const providerFor = (id: string) => (id.startsWith(prefix) ? tomtom : google);

const searcher = () => (env.PLACES_PROVIDER === 'tomtom' ? tomtom : google);

const parts = ['street', 'village', 'commune', 'district', 'province', 'postcode'] as const;

const extras = ['address', ...parts, 'country', 'phone', 'website', 'hours', 'link'] as const;

const present = (row: Row) => ({
  id: row.id,
  name: row.name,
  city: row.city,
  category: row.category,
  lat: row.location.y,
  lng: row.location.x,
  radius: row.radius,
  ...Object.fromEntries(extras.flatMap((key) => (row[key]?.length ? [[key, row[key]]] : []))),
  ...(row.tags.length ? { tags: row.tags } : {}),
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

const visibleTo = (userId: string) =>
  and(
    ne(place.status, 'hidden'),
    or(
      and(eq(place.status, 'public'), ownRow),
      eq(place.createdBy, userId),
      exists(
        db
          .select({ id: stop.id })
          .from(stop)
          .innerJoin(tripMember, eq(tripMember.tripId, stop.tripId))
          .where(and(eq(stop.placeId, place.id), eq(tripMember.userId, userId))),
      ),
    ),
  );

const point = (spot: Near) => sql`ST_SetSRID(ST_MakePoint(${spot.lng}, ${spot.lat}), 4326)::geography`;

const within = (spot: Near, metres: number) =>
  sql`ST_DWithin(${place.location}::geography, ${point(spot)}, ${metres})`;

const metresFrom = (spot: Near) =>
  sql<number>`round(ST_Distance(${place.location}::geography, ${point(spot)}))::int`;

const whereOf = (row: Row) =>
  [
    ...new Set(
      [row.street, row.commune, row.district, row.city, row.province].filter((part) => part?.trim()),
    ),
  ].join(', ') || row.city;

const asSuggestion = (row: Row, distance?: number): Suggestion => ({
  id: row.id,
  name: row.name,
  address: whereOf(row),
  lat: row.location.y,
  lng: row.location.x,
  ...(distance === undefined ? {} : { distance }),
});

const withoutDuplicates = (ours: Suggestion[], theirs: Suggestion[]) => {
  const names = new Set(ours.map((item) => item.name.toLowerCase()));
  return [...ours, ...theirs.filter((item) => !names.has(item.name.toLowerCase()))];
};

export async function search(userId: string, input: string, session?: string, near?: Near) {
  const ours = await db
    .select()
    .from(place)
    .where(
      and(
        visibleTo(userId),
        or(ilike(place.name, `%${input}%`), sql`lower(${place.name}) % lower(${input})`),
        near?.countries?.length
          ? or(inArray(place.country, near.countries), isNull(place.country))
          : undefined,
      ),
    )
    .orderBy(
      desc(sql`round(word_similarity(lower(${input}), lower(${place.name}))::numeric, 1)`),
      near ? metresFrom(near) : desc(place.createdAt),
    )
    .limit(8);
  if (ours.length >= enough) return ours.map((row) => asSuggestion(row));
  await spend('search', env.PLACES_SEARCH_DAILY);
  const theirs = await searcher().search(input, session, near);
  return withoutDuplicates(
    ours.map((row) => asSuggestion(row)),
    theirs,
  );
}

const linkRange = 30_000;

const simple = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

const sameName = (a: string, b: string) => simple(a).includes(simple(b)) || simple(b).includes(simple(a));

export async function findByName(userId: string, name: string, near: Near) {
  const [known] = await db
    .select()
    .from(place)
    .where(
      and(
        visibleTo(userId),
        within(near, linkRange),
        sql`similarity(lower(${place.name}), lower(${name})) > 0.5`,
      ),
    )
    .orderBy(desc(sql`similarity(lower(${place.name}), lower(${name}))`))
    .limit(1);
  if (known) return { lat: known.location.y, lng: known.location.x };
  const open = (await osm.lookup(name, near).catch(() => [])).find((item) => sameName(item.name, name));
  if (open) return { lat: open.lat, lng: open.lng };
  await spend('search', env.PLACES_SEARCH_DAILY);
  const found = (await searcher().search(name, undefined, near)).find(
    (item) =>
      item.lat !== undefined &&
      item.lng !== undefined &&
      sameName(item.name, name) &&
      getDistance(near, { lat: item.lat, lng: item.lng }) <= linkRange,
  );
  return found?.lat !== undefined && found.lng !== undefined ? { lat: found.lat, lng: found.lng } : undefined;
}

export async function nearby(userId: string, spot: Near, radius = range) {
  const ours = await db
    .select({ row: place, distance: metresFrom(spot) })
    .from(place)
    .where(and(visibleTo(userId), within(spot, radius)))
    .orderBy(metresFrom(spot))
    .limit(8);
  if (ours.length >= enough) return ours.map(({ row, distance }) => asSuggestion(row, distance));
  await spend('search', env.PLACES_SEARCH_DAILY);
  const theirs = await searcher().nearby(spot, radius);
  return withoutDuplicates(
    ours.map(({ row, distance }) => asSuggestion(row, distance)),
    theirs.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0)),
  );
}

const aroundRange = 20_000;

export async function around(userId: string, spot: Near) {
  const rows = await db
    .select()
    .from(place)
    .where(and(visibleTo(userId), notLike(place.id, `${osmPrefix}%`), within(spot, aroundRange)))
    .orderBy(metresFrom(spot))
    .limit(60);
  return rows.map(present);
}

export async function similar(userId: string, name: string, spot: Near) {
  const rows = await db
    .select()
    .from(place)
    .where(
      and(
        visibleTo(userId),
        or(
          and(within(spot, range), sql`similarity(lower(${place.name}), lower(${name})) > 0.3`),
          within(spot, sameSpot),
        ),
      ),
    )
    .orderBy(desc(sql`similarity(lower(${place.name}), lower(${name}))`), metresFrom(spot))
    .limit(3);
  return rows.map(present);
}

type NewPlace = {
  id?: string;
  name: string;
  city?: string;
  category: Category;
  lat: number;
  lng: number;
} & Omit<Extra, 'hours' | 'tags'> &
  Omit<osm.Address, 'city' | 'country'> & { link?: string };

export const addressAt = (spot: Near) => osm.address(spot).catch((): osm.Address => ({}));

export async function create(userId: string, input: NewPlace) {
  const id = `${travellerPrefix}${input.id ?? randomUUID()}`;
  const [existing] = await db.select().from(place).where(eq(place.id, id));
  if (existing) {
    if (existing.createdBy !== userId) throw new AppError(409, 'id_taken', 'This place id is already used');
    return present(existing);
  }
  const [today] = await db
    .select({ total: count() })
    .from(place)
    .where(and(eq(place.createdBy, userId), sql`${place.createdAt} > now() - interval '1 day'`));
  if ((today?.total ?? 0) >= env.PLACES_ADD_DAILY) {
    throw new AppError(429, 'places_limit', 'You have added a lot of places today, try again tomorrow');
  }
  const known: osm.Address = parts.some((key) => input[key]) ? {} : await addressAt(input);
  const [row] = await db
    .insert(place)
    .values({
      ...known,
      id,
      name: input.name,
      city: input.city || known.city || '',
      category: input.category,
      location: { x: input.lng, y: input.lat },
      radius: radii[input.category],
      address: input.address,
      ...Object.fromEntries(parts.flatMap((key) => (input[key] ? [[key, input[key]]] : []))),
      country: input.country ?? known.country,
      phone: input.phone,
      website: input.website,
      link: input.link,
      status: 'private',
      createdBy: userId,
    })
    .returning();
  if (!row) throw new AppError(500, 'internal', 'Could not add the place');
  return present(row);
}

export async function report(
  userId: string,
  id: string,
  reason: (typeof placeReport.$inferInsert)['reason'],
) {
  if (!isTraveller(id))
    throw new AppError(422, 'not_reportable', 'Only places added by travellers can be reported');
  const [found] = await db
    .select({ id: place.id })
    .from(place)
    .where(and(eq(place.id, id), visibleTo(userId)));
  if (!found) throw notFound('Place not found');
  await db.transaction(async (tx) => {
    await tx.insert(placeReport).values({ placeId: id, userId, reason }).onConflictDoNothing();
    const [reports] = await tx
      .select({ total: count() })
      .from(placeReport)
      .where(eq(placeReport.placeId, id));
    if ((reports?.total ?? 0) >= 3) await tx.update(place).set({ status: 'hidden' }).where(eq(place.id, id));
  });
}

export async function usable(userId: string, placeId: string) {
  if (!placeId.startsWith(travellerPrefix)) return;
  const [found] = await db
    .select({ id: place.id })
    .from(place)
    .where(and(eq(place.id, placeId), visibleTo(userId)));
  if (!found) throw new AppError(422, 'unknown_place', 'This place isn’t available');
}

export async function noteUse(placeId: string) {
  if (!isTraveller(placeId)) return;
  const [trips] = await db
    .select({ total: countDistinct(stop.tripId) })
    .from(stop)
    .where(eq(stop.placeId, placeId));
  if ((trips?.total ?? 0) >= 2) {
    await db
      .update(place)
      .set({ status: 'public' })
      .where(and(eq(place.id, placeId), eq(place.status, 'private')));
  }
}

async function refresh(id: string, session?: string) {
  await spend('details', env.PLACES_DETAILS_DAILY);
  const { lat, lng, ...found } = await providerFor(id).details(id, session);
  const known = await addressAt({ lat, lng });
  const values = {
    address: null,
    street: null,
    village: null,
    commune: null,
    district: null,
    postcode: null,
    province: null,
    country: null,
    phone: null,
    website: null,
    hours: null,
    ...known,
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

export async function details(userId: string, id: string, session?: string) {
  if (isOwn(id)) {
    const [mine] = await db
      .select()
      .from(place)
      .where(and(eq(place.id, id), visibleTo(userId)));
    if (!mine) throw notFound('Place not found');
    return present(mine);
  }
  const [cached] = await db
    .select()
    .from(place)
    .where(and(eq(place.id, id), gt(place.refreshedAt, new Date(Date.now() - freshFor))));
  return present(cached ?? (await refresh(id, session)));
}

export async function ofTrip(tripId: string) {
  const used = db.selectDistinct({ id: stop.placeId }).from(stop).where(eq(stop.tripId, tripId));
  const rows = await db
    .select()
    .from(place)
    .where(and(inArray(place.id, used), ne(place.status, 'hidden')))
    .limit(2000);
  const stale = rows
    .filter((row) => !isOwn(row.id) && row.refreshedAt < new Date(Date.now() - freshFor))
    .slice(0, 20);
  const refreshed = new Map(
    (await Promise.all(stale.map((row) => refresh(row.id).catch(() => row)))).map((row) => [row.id, row]),
  );
  return rows.map((row) => present(refreshed.get(row.id) ?? row));
}

export async function forgetCopies(now = new Date()) {
  const used = db.select({ id: stop.id }).from(stop).where(eq(stop.placeId, place.id));
  const gone = await db
    .delete(place)
    .where(
      and(
        notLike(place.id, `${travellerPrefix}%`),
        notLike(place.id, `${osmPrefix}%`),
        lt(place.refreshedAt, new Date(now.getTime() - forgetAfter)),
        notExists(used),
      ),
    )
    .returning({ id: place.id });
  return gone.length;
}
