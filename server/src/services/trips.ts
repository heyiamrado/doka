import { randomInt, randomUUID } from 'node:crypto';

import { addDays, differenceInCalendarDays, format, parseISO } from 'date-fns';
import { and, asc, eq, notExists, notInArray } from 'drizzle-orm';

import { db } from '../db/client.js';
import { day, inviteCode, stop, trip, tripMember } from '../db/schema.js';
import { AppError, notFound } from '../errors.js';
import { remove as removeFile } from '../storage.js';
import { filesOf } from './photos.js';
import { clearMoney, receiptsOf } from './money.js';
import { dateMessage, fits, type NewTrip, type TripChanges } from '../schemas/trips.js';

type Row = typeof trip.$inferSelect;
type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Origin = { name: string; lat: number; lng: number };

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export const codeLength = 10;

const newCode = () => Array.from({ length: codeLength }, () => alphabet[randomInt(alphabet.length)]).join('');

export const present = (row: Row, role?: string) => ({
  id: row.id,
  name: row.name,
  destination: row.destination,
  startDate: row.startDate,
  endDate: row.endDate,
  currency: row.currency,
  status: row.status,
  ...(role === 'viewer' ? {} : { inviteCode: row.inviteCode }),
  createdBy: row.createdBy,
  ...(row.budget === null ? {} : { budget: row.budget }),
  ...(row.origin && row.originName
    ? { origin: { name: row.originName, lat: row.origin.y, lng: row.origin.x } }
    : {}),
});

const place = (origin: Origin | null | undefined) =>
  origin === undefined
    ? {}
    : origin === null
      ? { origin: null, originName: null }
      : { origin: { x: origin.lng, y: origin.lat }, originName: origin.name };

const datesOf = (start: string, end: string) =>
  Array.from({ length: differenceInCalendarDays(end, start) + 1 }, (_, index) =>
    format(addDays(parseISO(start), index), 'yyyy-MM-dd'),
  );

async function syncDays(tx: Tx, tripId: string, start: string, end: string) {
  const dates = datesOf(start, end);
  const used = tx.select({ id: stop.id }).from(stop).where(eq(stop.dayId, day.id));
  await tx.delete(day).where(and(eq(day.tripId, tripId), notInArray(day.date, dates), notExists(used)));
  await tx
    .insert(day)
    .values(dates.map((date) => ({ tripId, date })))
    .onConflictDoNothing();
}

async function load(tx: Tx | typeof db, id: string) {
  const [found] = await tx.select().from(trip).where(eq(trip.id, id));
  if (!found) throw notFound('Trip not found');
  return found;
}

export async function list(userId: string) {
  const rows = await db
    .select({ trip, role: tripMember.role })
    .from(trip)
    .innerJoin(tripMember, eq(tripMember.tripId, trip.id))
    .where(eq(tripMember.userId, userId))
    .orderBy(asc(trip.startDate), asc(trip.id))
    .limit(200);
  return rows.map((row) => present(row.trip, row.role));
}

export async function find(id: string, role?: string) {
  return present(await load(db, id), role);
}

async function claimCode(tx: Tx) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const [claimed] = await tx
      .insert(inviteCode)
      .values({ code: newCode() })
      .onConflictDoNothing()
      .returning();
    if (claimed) return claimed.code;
  }
  throw new AppError(500, 'internal', 'Could not create an invite code');
}

export async function create(userId: string, { id = randomUUID(), guests, origin, ...fields }: NewTrip) {
  return db.transaction(async (tx) => {
    const [existing] = await tx.select().from(trip).where(eq(trip.id, id));
    if (existing) {
      if (existing.createdBy !== userId) throw new AppError(409, 'id_taken', 'This trip id is already used');
      return present(existing);
    }
    const [row] = await tx
      .insert(trip)
      .values({ ...fields, ...place(origin), id, createdBy: userId, inviteCode: await claimCode(tx) })
      .returning();
    if (!row) throw new AppError(500, 'internal', 'Could not create the trip');
    await tx
      .insert(tripMember)
      .values([
        { tripId: id, userId, role: 'owner' as const },
        ...guests.map((guestName) => ({ tripId: id, guestName, role: 'editor' as const })),
      ]);
    await syncDays(tx, id, row.startDate, row.endDate);
    return present(row);
  });
}

export async function update(id: string, { origin, ...changes }: TripChanges) {
  return db.transaction(async (tx) => {
    const current = await load(tx, id);
    const startDate = changes.startDate ?? current.startDate;
    const endDate = changes.endDate ?? current.endDate;
    if (!fits({ startDate, endDate })) throw new AppError(400, 'invalid_dates', dateMessage);
    const [row] = await tx
      .update(trip)
      .set({ ...changes, ...place(origin) })
      .where(eq(trip.id, id))
      .returning();
    if (!row) throw notFound('Trip not found');
    if (changes.startDate || changes.endDate) await syncDays(tx, id, startDate, endDate);
    return present(row);
  });
}

export async function newInviteCode(id: string) {
  return db.transaction(async (tx) => {
    const [row] = await tx
      .update(trip)
      .set({ inviteCode: await claimCode(tx) })
      .where(eq(trip.id, id))
      .returning();
    if (!row) throw notFound('Trip not found');
    return present(row);
  });
}

export async function remove(id: string) {
  const files = [...(await receiptsOf(id)), ...(await filesOf(id))];
  await db.transaction(async (tx) => {
    await clearMoney(tx, id);
    await tx.delete(trip).where(eq(trip.id, id));
  });
  await Promise.all(files.map((key) => removeFile(key)));
}
