import { randomUUID } from 'node:crypto';

import { and, asc, desc, eq, exists, gte, lte, or } from 'drizzle-orm';
import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing';

import { db } from '../db/client.js';
import { day, stop, trip } from '../db/schema.js';
import { AppError, notFound } from '../errors.js';
import type { NewStop, SavedStop, StopChanges } from '../schemas/stops.js';

type Row = typeof stop.$inferSelect;
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const present = (row: Row) => ({
  id: row.id,
  tripId: row.tripId,
  dayId: row.dayId,
  placeId: row.placeId,
  position: row.position,
  expectedCost: row.expectedCost,
  ...(row.time ? { time: row.time } : {}),
  ...(row.notes ? { notes: row.notes } : {}),
  ...(row.visit ? { visit: row.visit } : {}),
  ...(row.source ? { source: row.source } : {}),
});

const taken = () => new AppError(409, 'id_taken', 'This stop id is already used');

async function dayIn(tx: Tx, tripId: string, dayId: string) {
  const [found] = await tx
    .select({ id: day.id })
    .from(day)
    .where(and(eq(day.id, dayId), eq(day.tripId, tripId)));
  if (!found) throw notFound('Day not found');
}

async function lastPosition(tx: Tx, dayId: string) {
  const [last] = await tx
    .select({ position: stop.position })
    .from(stop)
    .where(eq(stop.dayId, dayId))
    .orderBy(desc(stop.position))
    .limit(1);
  return generateKeyBetween(last?.position ?? null, null);
}

async function load(tx: Tx, tripId: string, id: string) {
  const [found] = await tx
    .select()
    .from(stop)
    .where(and(eq(stop.id, id), eq(stop.tripId, tripId)));
  if (!found) throw notFound('Stop not found');
  return found;
}

export async function days(tripId: string) {
  const used = db.select({ id: stop.id }).from(stop).where(eq(stop.dayId, day.id));
  return db
    .select({ id: day.id, tripId: day.tripId, date: day.date })
    .from(day)
    .innerJoin(trip, eq(trip.id, day.tripId))
    .where(
      and(
        eq(day.tripId, tripId),
        or(and(gte(day.date, trip.startDate), lte(day.date, trip.endDate)), exists(used)),
      ),
    )
    .orderBy(asc(day.date));
}

export async function list(tripId: string) {
  const rows = await db
    .select()
    .from(stop)
    .where(eq(stop.tripId, tripId))
    .orderBy(asc(stop.position), asc(stop.id))
    .limit(2000);
  return rows.map(present);
}

export async function add(tripId: string, { id = randomUUID(), ...input }: NewStop) {
  return db.transaction(async (tx) => {
    const [existing] = await tx.select().from(stop).where(eq(stop.id, id));
    if (existing) {
      if (existing.tripId !== tripId) throw taken();
      return present(existing);
    }
    await dayIn(tx, tripId, input.dayId);
    const [row] = await tx
      .insert(stop)
      .values({ ...input, id, tripId, position: await lastPosition(tx, input.dayId) })
      .returning();
    if (!row) throw new AppError(500, 'internal', 'Could not add the stop');
    return present(row);
  });
}

export async function update(tripId: string, id: string, changes: StopChanges) {
  return db.transaction(async (tx) => {
    const current = await load(tx, tripId, id);
    const isMove = changes.dayId !== undefined && changes.dayId !== current.dayId;
    if (isMove && changes.dayId) await dayIn(tx, tripId, changes.dayId);
    const position = isMove && changes.dayId ? await lastPosition(tx, changes.dayId) : current.position;
    const [row] = await tx
      .update(stop)
      .set({ ...changes, position })
      .where(eq(stop.id, id))
      .returning();
    if (!row) throw notFound('Stop not found');
    return present(row);
  });
}

export async function save(tripId: string, id: string, input: SavedStop) {
  return db.transaction(async (tx) => {
    await dayIn(tx, tripId, input.dayId);
    const values = {
      time: null,
      notes: null,
      visit: null,
      source: null,
      ...input,
    };
    const [row] = await tx
      .insert(stop)
      .values({ ...values, id, tripId })
      .onConflictDoUpdate({ target: stop.id, set: values, setWhere: eq(stop.tripId, tripId) })
      .returning();
    if (!row) throw taken();
    return present(row);
  });
}

export async function remove(tripId: string, id: string) {
  const [row] = await db
    .delete(stop)
    .where(and(eq(stop.id, id), eq(stop.tripId, tripId)))
    .returning();
  if (!row) throw notFound('Stop not found');
  return present(row);
}

export async function reorder(tripId: string, dayId: string, ids: string[]) {
  await db.transaction(async (tx) => {
    await dayIn(tx, tripId, dayId);
    const positions = generateNKeysBetween(null, null, ids.length);
    for (const [index, id] of ids.entries()) {
      await tx
        .update(stop)
        .set({ position: positions[index] })
        .where(and(eq(stop.id, id), eq(stop.dayId, dayId), eq(stop.tripId, tripId)));
    }
  });
}
