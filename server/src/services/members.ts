import { and, asc, desc, eq } from 'drizzle-orm';

import { db } from '../db/client.js';
import { tripMember, user } from '../db/schema.js';
import { AppError, notFound } from '../errors.js';
import { link } from '../storage.js';
import { hasMoney } from './money.js';

type Role = (typeof tripMember.$inferSelect)['role'];

type Row = {
  id: string;
  tripId: string;
  userId: string | null;
  guestName: string | null;
  role: Role;
  name: string | null;
  image: string | null;
};

const columns = {
  id: tripMember.id,
  tripId: tripMember.tripId,
  userId: tripMember.userId,
  guestName: tripMember.guestName,
  role: tripMember.role,
  name: user.name,
  image: user.image,
};

const present = async ({ guestName, name, userId, image, ...row }: Row) => ({
  ...row,
  ...(userId ? { userId } : {}),
  ...(image ? { photo: await link(image) } : {}),
  name: name ?? guestName ?? 'Traveler',
});

export async function roleOf(tripId: string, userId: string) {
  const [found] = await db
    .select({ role: tripMember.role })
    .from(tripMember)
    .where(and(eq(tripMember.tripId, tripId), eq(tripMember.userId, userId)));
  return found?.role;
}

export async function list(tripId: string) {
  const rows = await db
    .select(columns)
    .from(tripMember)
    .leftJoin(user, eq(user.id, tripMember.userId))
    .where(eq(tripMember.tripId, tripId))
    .orderBy(desc(eq(tripMember.role, 'owner')), asc(tripMember.joinedAt), asc(tripMember.id))
    .limit(200);
  return Promise.all(rows.map(present));
}

export async function addGuest(tripId: string, name: string) {
  const [row] = await db.insert(tripMember).values({ tripId, guestName: name, role: 'editor' }).returning({
    id: tripMember.id,
    tripId: tripMember.tripId,
    userId: tripMember.userId,
    guestName: tripMember.guestName,
    role: tripMember.role,
  });
  if (!row) throw new AppError(500, 'internal', 'Could not add the guest');
  return present({ ...row, name: null, image: null });
}

async function editable(tripId: string, memberId: string) {
  const [found] = await db
    .select({ role: tripMember.role })
    .from(tripMember)
    .where(and(eq(tripMember.id, memberId), eq(tripMember.tripId, tripId)));
  if (!found) throw notFound('Member not found');
  if (found.role === 'owner')
    throw new AppError(403, 'owner_locked', 'The trip owner can’t be changed or removed');
}

export async function setRole(tripId: string, memberId: string, role: Exclude<Role, 'owner'>) {
  await editable(tripId, memberId);
  await db.update(tripMember).set({ role }).where(eq(tripMember.id, memberId));
  const [member] = (await list(tripId)).filter((item) => item.id === memberId);
  if (!member) throw notFound('Member not found');
  return member;
}

export async function remove(tripId: string, memberId: string) {
  await editable(tripId, memberId);
  if (await hasMoney(memberId)) {
    throw new AppError(409, 'member_has_money', 'This traveler has expenses or payments in the trip');
  }
  const [gone] = await db
    .delete(tripMember)
    .where(eq(tripMember.id, memberId))
    .returning({ userId: tripMember.userId });
  return gone?.userId;
}
