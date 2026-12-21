import { and, asc, eq } from 'drizzle-orm';

import { db } from '../db/client.js';
import { day, daySession as session, trackPoint } from '../db/schema.js';
import { AppError, notFound } from '../errors.js';
import type { NewPoints, SavedSession } from '../schemas/sessions.js';

type Row = typeof session.$inferSelect;

const present = ({ startedAt, endedAt, ...row }: Row) => ({
  ...row,
  startedAt: startedAt.toISOString(),
  ...(endedAt ? { endedAt: endedAt.toISOString() } : {}),
});

export async function list(tripId: string, userId: string) {
  const rows = await db
    .select()
    .from(session)
    .where(and(eq(session.tripId, tripId), eq(session.userId, userId)))
    .orderBy(asc(session.startedAt));
  return rows.map(present);
}

export async function save(tripId: string, userId: string, id: string, input: SavedSession) {
  const [inTrip] = await db
    .select({ id: day.id })
    .from(day)
    .where(and(eq(day.id, input.dayId), eq(day.tripId, tripId)));
  if (!inTrip) throw new AppError(422, 'unknown_day', 'This day isn’t part of the trip');
  const values = {
    dayId: input.dayId,
    status: input.status,
    startedAt: new Date(input.startedAt),
    endedAt: input.endedAt ? new Date(input.endedAt) : null,
  };
  const [row] = await db
    .insert(session)
    .values({ ...values, id, tripId, userId })
    .onConflictDoUpdate({
      target: session.id,
      set: values,
      setWhere: and(eq(session.tripId, tripId), eq(session.userId, userId)),
    })
    .returning();
  if (!row) throw new AppError(409, 'id_taken', 'This id is already used');
  return present(row);
}

async function mine(tripId: string, userId: string, id: string) {
  const [found] = await db
    .select({ id: session.id })
    .from(session)
    .where(and(eq(session.id, id), eq(session.tripId, tripId), eq(session.userId, userId)));
  if (!found) throw notFound('Day recording not found');
}

export async function points(tripId: string, userId: string, id: string) {
  await mine(tripId, userId, id);
  const rows = await db
    .select()
    .from(trackPoint)
    .where(eq(trackPoint.sessionId, id))
    .orderBy(asc(trackPoint.at))
    .limit(20000);
  return rows.map(({ sessionId: _, at, gap, ...point }) => ({
    ...point,
    at: at.toISOString(),
    ...(gap ? { gap } : {}),
  }));
}

export async function append(tripId: string, userId: string, id: string, { points: added }: NewPoints) {
  await mine(tripId, userId, id);
  await db
    .insert(trackPoint)
    .values(added.map((point) => ({ ...point, at: new Date(point.at), gap: !!point.gap, sessionId: id })))
    .onConflictDoNothing();
}
