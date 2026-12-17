import { eq } from 'drizzle-orm';
import { DatabaseError } from 'pg';

import { db } from '../db/client.js';
import { user } from '../db/schema.js';
import { AppError, notFound } from '../errors.js';
import type { UpdateMe } from '../schemas/me.js';
import { username as usernameRule } from '../schemas/me.js';
import { link, remove, save } from '../storage.js';
import { avatarKey, toAvatar } from './avatars.js';

const columns = {
  id: user.id,
  name: user.name,
  email: user.email,
  username: user.username,
  homeCurrency: user.homeCurrency,
  image: user.image,
};

type Row = { [key in keyof typeof columns]: (typeof columns)[key]['_']['data'] | null };

const present = async ({ image, ...row }: Row) => ({
  ...row,
  avatarUrl: image ? await link(image) : null,
});

const isTaken = (error: unknown): boolean =>
  error instanceof DatabaseError
    ? error.code === '23505' && error.constraint === 'users_username_unique'
    : error instanceof Error && error.cause !== undefined && isTaken(error.cause);

async function load(id: string) {
  const [found] = await db.select(columns).from(user).where(eq(user.id, id));
  if (!found) throw notFound('User not found');
  return found;
}

export async function findMe(id: string) {
  return present(await load(id));
}

export async function updateMe(id: string, changes: UpdateMe) {
  try {
    const [updated] = await db.update(user).set(changes).where(eq(user.id, id)).returning(columns);
    if (!updated) throw notFound('User not found');
    return present(updated);
  } catch (error) {
    if (isTaken(error)) throw new AppError(409, 'username_taken', 'This username is taken');
    throw error;
  }
}

export async function isFree(name: string) {
  const parsed = usernameRule.safeParse(name);
  if (!parsed.success) return { available: false, reason: parsed.error.issues[0]?.message ?? 'Invalid' };
  const [found] = await db.select({ id: user.id }).from(user).where(eq(user.username, parsed.data));
  return found ? { available: false, reason: 'This username is taken' } : { available: true };
}

async function setImage(id: string, image: string | null) {
  const [updated] = await db.update(user).set({ image }).where(eq(user.id, id)).returning(columns);
  if (!updated) throw notFound('User not found');
  return updated;
}

export async function setAvatar(id: string, upload: Buffer) {
  const previous = (await load(id)).image;
  const key = avatarKey(id);
  await save(key, await toAvatar(upload), 'image/webp');
  const updated = await setImage(id, key);
  if (previous) await remove(previous);
  return present(updated);
}

export async function removeAvatar(id: string) {
  const previous = (await load(id)).image;
  const updated = await setImage(id, null);
  if (previous) await remove(previous);
  return present(updated);
}
