import { eq } from 'drizzle-orm';

import { db } from '../db/client.js';
import { user } from '../db/schema.js';
import { notFound } from '../errors.js';
import type { UpdateMe } from '../schemas/me.js';

const columns = { id: user.id, name: user.name, email: user.email, homeCurrency: user.homeCurrency };

export async function findMe(id: string) {
  const [found] = await db.select(columns).from(user).where(eq(user.id, id));
  if (!found) throw notFound('User not found');
  return found;
}

export async function updateMe(id: string, changes: UpdateMe) {
  const [updated] = await db.update(user).set(changes).where(eq(user.id, id)).returning(columns);
  if (!updated) throw notFound('User not found');
  return updated;
}
