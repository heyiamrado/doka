import { eq } from 'drizzle-orm';

import { db } from '../db/client.js';
import { trip, tripMember } from '../db/schema.js';
import { notFound } from '../errors.js';
import * as members from './members.js';
import { present } from './trips.js';

async function byCode(code: string) {
  const [found] = await db.select().from(trip).where(eq(trip.inviteCode, code));
  if (!found) throw notFound('No trip uses this code');
  return found;
}

export async function preview(code: string) {
  const row = await byCode(code);
  const shown = present({ ...row, budget: null, origin: null, originName: null });
  return { trip: shown, members: await members.list(row.id) };
}

export async function join(code: string, userId: string) {
  const row = await byCode(code);
  await db
    .insert(tripMember)
    .values({ tripId: row.id, userId, role: 'editor' })
    .onConflictDoNothing({ target: [tripMember.tripId, tripMember.userId] });
  return present(row);
}
