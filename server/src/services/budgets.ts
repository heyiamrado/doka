import { asc, eq } from 'drizzle-orm';

import { db } from '../db/client.js';
import { budgetCategory, trip } from '../db/schema.js';
import type { Budget } from '../schemas/trips.js';

type Row = typeof budgetCategory.$inferSelect;

const present = (row: Row) => ({
  id: row.id,
  tripId: row.tripId,
  category: row.category,
  ...(row.limit === null ? {} : { limit: row.limit }),
  extra: row.extra,
});

export async function list(tripId: string) {
  const rows = await db
    .select()
    .from(budgetCategory)
    .where(eq(budgetCategory.tripId, tripId))
    .orderBy(asc(budgetCategory.category));
  return rows.map(present);
}

export async function save(tripId: string, { total, rows }: Budget) {
  await db.transaction(async (tx) => {
    await tx
      .update(trip)
      .set({ budget: total ?? null })
      .where(eq(trip.id, tripId));
    await tx.delete(budgetCategory).where(eq(budgetCategory.tripId, tripId));
    if (rows.length) await tx.insert(budgetCategory).values(rows.map((row) => ({ ...row, tripId })));
  });
  return list(tripId);
}
