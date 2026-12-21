import { and, desc, eq, isNotNull } from 'drizzle-orm';

import { db } from '../db/client.js';
import { daySession, photo, stop, user } from '../db/schema.js';
import { AppError, notFound } from '../errors.js';
import type { SavedPhoto } from '../schemas/photos.js';
import { link, remove as removeFile, save as saveFile } from '../storage.js';
import { photoKey, toPhoto } from './avatars.js';

type Row = typeof photo.$inferSelect;

const present = async ({
  file,
  takenAt,
  createdAt: _,
  updatedAt: __,
  caption,
  sessionId,
  stopId,
  placeId,
  ...row
}: Row) => ({
  ...row,
  takenAt: takenAt.toISOString(),
  uri: file ? await link(file) : null,
  ...(caption ? { caption } : {}),
  ...(sessionId ? { sessionId } : {}),
  ...(stopId ? { stopId } : {}),
  ...(placeId ? { placeId } : {}),
});

const limit = 1000;

export async function list(tripId: string) {
  const rows = await db
    .select()
    .from(photo)
    .where(and(eq(photo.tripId, tripId), isNotNull(photo.file)))
    .orderBy(photo.takenAt)
    .limit(limit);
  return Promise.all(rows.map(present));
}

async function placeOf(tripId: string, stopId?: string) {
  if (!stopId) return null;
  const [found] = await db
    .select({ placeId: stop.placeId })
    .from(stop)
    .where(and(eq(stop.id, stopId), eq(stop.tripId, tripId)));
  if (!found) throw new AppError(422, 'unknown_stop', 'This stop isn’t part of the trip');
  return found.placeId;
}

async function sessionIn(tripId: string, userId: string, sessionId?: string) {
  if (!sessionId) return;
  const [found] = await db
    .select({ id: daySession.id })
    .from(daySession)
    .where(and(eq(daySession.id, sessionId), eq(daySession.tripId, tripId), eq(daySession.userId, userId)));
  if (!found) throw new AppError(422, 'unknown_session', 'This day recording isn’t yours in this trip');
}

export async function save(tripId: string, userId: string, id: string, input: SavedPhoto) {
  await sessionIn(tripId, userId, input.sessionId);
  const values = {
    ...input,
    sessionId: input.sessionId ?? null,
    stopId: input.stopId ?? null,
    caption: input.caption || null,
    takenAt: new Date(input.takenAt),
    placeId: await placeOf(tripId, input.stopId),
  };
  const [row] = await db
    .insert(photo)
    .values({ ...values, id, tripId, userId })
    .onConflictDoUpdate({
      target: photo.id,
      set: {
        caption: values.caption,
        isPublic: values.isPublic,
        stopId: values.stopId,
        placeId: values.placeId,
      },
      setWhere: and(eq(photo.tripId, tripId), eq(photo.userId, userId)),
    })
    .returning();
  if (!row) throw new AppError(409, 'id_taken', 'This id is already used');
  return present(row);
}

async function mine(tripId: string, userId: string, id: string) {
  const [row] = await db
    .select()
    .from(photo)
    .where(and(eq(photo.id, id), eq(photo.tripId, tripId), eq(photo.userId, userId)));
  return row;
}

export async function attach(tripId: string, userId: string, id: string, upload: Buffer) {
  const found = await mine(tripId, userId, id);
  if (!found) throw notFound('Photo not found');
  const { data, width, height } = await toPhoto(upload);
  const file = photoKey(tripId, id);
  await saveFile(file, data, 'image/webp');
  const [row] = await db.update(photo).set({ file, width, height }).where(eq(photo.id, id)).returning();
  if (found.file) await removeFile(found.file);
  return present(row ?? found);
}

export async function remove(tripId: string, userId: string, id: string) {
  const [other] = await db
    .select({ userId: photo.userId })
    .from(photo)
    .where(and(eq(photo.id, id), eq(photo.tripId, tripId)));
  if (!other) return;
  if (other.userId !== userId) throw notFound('Photo not found');
  const [row] = await db.delete(photo).where(eq(photo.id, id)).returning({ file: photo.file });
  if (row?.file) await removeFile(row.file);
}

export async function filesOf(tripId: string) {
  const rows = await db.select({ file: photo.file }).from(photo).where(eq(photo.tripId, tripId));
  return rows.flatMap((row) => (row.file ? [row.file] : []));
}

export async function moments(placeId: string) {
  const rows = await db
    .select({ row: photo, name: user.name })
    .from(photo)
    .innerJoin(user, eq(user.id, photo.userId))
    .where(and(eq(photo.placeId, placeId), eq(photo.isPublic, true), isNotNull(photo.file)))
    .orderBy(desc(photo.takenAt))
    .limit(60);
  return Promise.all(
    rows.map(async ({ row, name }) => {
      const { id, placeId, takenAt, width, height, caption, isPublic, uri } = await present(row);
      return { id, placeId, takenAt, width, height, caption, isPublic, uri, name };
    }),
  );
}
