import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { getDistance } from 'geolib';

import { db } from '../db/client.js';
import { checkIn, day, place, stop, trip } from '../db/schema.js';
import { AppError, notFound } from '../errors.js';
import { scoreCheckIn } from '../points.js';
import type { NewCheckIn } from '../schemas/check-ins.js';

const hour = 60 * 60 * 1000;

const repeatWindow = 6 * hour;

const refused = (code: string, message: string) => new AppError(422, code, message);

type Row = typeof checkIn.$inferSelect;

const present = ({ lat: _, lng: __, createdAt: ___, stopId, sessionId, at, ...row }: Row) => ({
  ...row,
  at: at.toISOString(),
  ...(stopId ? { stopId } : {}),
  ...(sessionId ? { sessionId } : {}),
});

export async function list(tripId: string) {
  const rows = await db
    .select()
    .from(checkIn)
    .where(eq(checkIn.tripId, tripId))
    .orderBy(asc(checkIn.at), asc(checkIn.id))
    .limit(2000);
  return rows.map(present);
}

function checkTime(input: NewCheckIn) {
  const at = Date.parse(input.at);
  if (at > Date.now() + 5 * 60 * 1000) throw refused('bad_time', 'This check-in is in the future');
  const local = Date.parse(`${input.localAt}Z`);
  if (Math.abs(local - at) > 14 * hour) throw refused('bad_time', 'The local time doesn’t match');
}

export async function create(tripId: string, userId: string, id: string, input: NewCheckIn, canPlan = true) {
  const [existing] = await db.select().from(checkIn).where(eq(checkIn.id, id));
  if (existing) {
    if (existing.tripId !== tripId || existing.userId !== userId) {
      throw new AppError(409, 'id_taken', 'This id is already used');
    }
    return present(existing);
  }
  if (input.isMocked) throw refused('mocked_location', 'Turn off mock locations to check in');
  checkTime(input);
  const date = input.localAt.slice(0, 10);
  const [found] = await db.select().from(trip).where(eq(trip.id, tripId));
  if (!found || found.status === 'archived' || date < found.startDate || date > found.endDate) {
    throw refused('trip_not_active', 'Check-ins open during the trip');
  }
  const [spot] = await db
    .select({ category: place.category, radius: place.radius, location: place.location })
    .from(place)
    .where(eq(place.id, input.placeId));
  if (!spot) throw notFound('Place not found');
  const distance = getDistance(
    { latitude: input.lat, longitude: input.lng },
    { latitude: spot.location.y, longitude: spot.location.x },
  );
  if (distance > spot.radius) throw refused('too_far', 'Get closer to check in');
  const at = new Date(input.at);
  const mine = and(eq(checkIn.userId, userId), eq(checkIn.placeId, input.placeId));
  const [recent] = await db
    .select({ id: checkIn.id })
    .from(checkIn)
    .where(
      and(
        mine,
        sql`abs(extract(epoch from ${checkIn.at} - ${at.toISOString()}::timestamptz)) * 1000 < ${repeatWindow}`,
      ),
    )
    .limit(1);
  if (recent) throw refused('duplicate', 'You checked in here in the last 6 hours');
  const [before] = await db.select({ id: checkIn.id }).from(checkIn).where(mine).limit(1);
  const planned = await plannedStop(tripId, date, input);
  const points = scoreCheckIn({
    category: spot.category,
    isFirstVisit: !before,
    isPlanned: !!planned,
    plannedTime: planned?.time ?? undefined,
    at: input.localAt,
  });
  return db.transaction(async (tx) => {
    const [row] = await tx
      .insert(checkIn)
      .values({ id, tripId, userId, ...input, stopId: planned?.id, at, points })
      .returning();
    if (planned && canPlan) await tx.update(stop).set({ visit: 'arrived' }).where(eq(stop.id, planned.id));
    if (!row) throw new AppError(500, 'internal', 'Could not save the check-in');
    return present(row);
  });
}

async function plannedStop(tripId: string, date: string, input: NewCheckIn) {
  const inTrip = and(eq(stop.tripId, tripId), eq(stop.placeId, input.placeId));
  if (input.stopId) {
    const [given] = await db
      .select({ id: stop.id, time: stop.time })
      .from(stop)
      .where(and(inTrip, eq(stop.id, input.stopId)));
    if (given) return given;
  }
  const [onDay] = await db
    .select({ id: stop.id, time: stop.time })
    .from(stop)
    .innerJoin(day, eq(day.id, stop.dayId))
    .where(and(inTrip, eq(day.date, date)))
    .orderBy(desc(stop.time))
    .limit(1);
  return onDay;
}
