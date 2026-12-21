import { and, desc, eq, inArray, lt, or } from 'drizzle-orm';

import { db } from '../db/client.js';
import { expense, settlement, share, stop, tripMember } from '../db/schema.js';
import { AppError, notFound } from '../errors.js';
import { link, remove, save } from '../storage.js';
import { receiptKey, toReceipt } from './avatars.js';
import type { NewSettlement, SavedExpense } from '../schemas/money.js';

const limit = 1000;

const taken = () => new AppError(409, 'id_taken', 'This id is already used');

const strangers = () => new AppError(422, 'not_a_member', 'Everyone in the expense must be in the trip');

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

type ExpenseRow = typeof expense.$inferSelect;

type ShareRow = typeof share.$inferSelect;

const presentSettlement = ({ createdBy: _, settledAt, ...row }: typeof settlement.$inferSelect) => ({
  ...row,
  settledAt: settledAt.toISOString(),
});

const presentShare = ({ raw, ...row }: ShareRow) => ({ ...row, ...(raw === null ? {} : { raw }) });

const presentExpense = async (
  { stopId, createdBy: _, receipt, spentAt, updatedAt, ...row }: ExpenseRow,
  shares: ShareRow[],
) => ({
  ...row,
  ...(receipt ? { receipt: await link(receipt) } : {}),
  spentAt: spentAt.replace(' ', 'T'),
  updatedAt: updatedAt.toISOString(),
  ...(stopId ? { stopId } : {}),
  shares: shares.filter((item) => item.expenseId === row.id).map(presentShare),
});

async function checkMembers(tx: Tx, tripId: string, ids: string[]) {
  const unique = [...new Set(ids)];
  const found = await tx
    .select({ id: tripMember.id })
    .from(tripMember)
    .where(and(eq(tripMember.tripId, tripId), inArray(tripMember.id, unique)));
  if (found.length !== unique.length) throw strangers();
}

async function sharesOf(ids: string[], tx: Tx | typeof db = db) {
  return ids.length ? tx.select().from(share).where(inArray(share.expenseId, ids)) : [];
}

export async function expenses(tripId: string) {
  const rows = await db
    .select()
    .from(expense)
    .where(eq(expense.tripId, tripId))
    .orderBy(desc(expense.spentAt), desc(expense.id))
    .limit(limit);
  const shares = await sharesOf(rows.map((row) => row.id));
  return Promise.all(rows.map((row) => presentExpense(row, shares)));
}

export async function saveExpense(tripId: string, id: string, userId: string, input: SavedExpense) {
  const { shares, spentAt, updatedAt, ...rest } = input;
  const fields = { ...rest, spentAt, updatedAt: new Date(updatedAt) };
  const total = shares.reduce((sum, item) => sum + item.amount, 0);
  if (total !== fields.baseAmount) {
    throw new AppError(422, 'shares_do_not_sum', 'The shares must add up to the amount');
  }
  if (fields.stopId) {
    const [inTrip] = await db
      .select({ id: stop.id })
      .from(stop)
      .where(and(eq(stop.id, fields.stopId), eq(stop.tripId, tripId)));
    if (!inTrip) throw new AppError(422, 'unknown_stop', 'This stop isn’t part of the trip');
  }
  return db.transaction(async (tx) => {
    await checkMembers(tx, tripId, [fields.paidBy, ...shares.map((item) => item.memberId)]);
    const [row] = await tx
      .insert(expense)
      .values({ ...fields, id, tripId, createdBy: userId })
      .onConflictDoUpdate({
        target: expense.id,
        set: fields,
        setWhere: and(eq(expense.tripId, tripId), lt(expense.updatedAt, fields.updatedAt)),
      })
      .returning();
    if (row) {
      await tx.delete(share).where(eq(share.expenseId, id));
      await tx
        .insert(share)
        .values(shares.map((item) => ({ ...item, expenseId: id, raw: item.raw ?? null })));
      return presentExpense(row, await sharesOf([id], tx));
    }
    const [kept] = await tx.select().from(expense).where(eq(expense.id, id));
    if (!kept || kept.tripId !== tripId) throw taken();
    return presentExpense(kept, await sharesOf([id], tx));
  });
}

export async function removeExpense(tripId: string, id: string) {
  const [gone] = await db
    .delete(expense)
    .where(and(eq(expense.id, id), eq(expense.tripId, tripId)))
    .returning({ receipt: expense.receipt });
  if (gone?.receipt) await remove(gone.receipt);
}

async function setReceipt(tripId: string, id: string, key: string | null) {
  const [found] = await db
    .select({ receipt: expense.receipt })
    .from(expense)
    .where(and(eq(expense.id, id), eq(expense.tripId, tripId)));
  if (!found) throw notFound('Expense not found');
  const [row] = await db.update(expense).set({ receipt: key }).where(eq(expense.id, id)).returning();
  if (found.receipt) await remove(found.receipt);
  if (!row) throw notFound('Expense not found');
  return presentExpense(row, await sharesOf([id]));
}

export async function attachReceipt(tripId: string, id: string, upload: Buffer) {
  const receipt = await toReceipt(upload);
  const key = receiptKey(tripId, id);
  await save(key, receipt, 'image/webp');
  return setReceipt(tripId, id, key);
}

export const clearReceipt = (tripId: string, id: string) => setReceipt(tripId, id, null);

export async function clearMoney(tx: Tx, tripId: string) {
  await tx.delete(settlement).where(eq(settlement.tripId, tripId));
  await tx.delete(expense).where(eq(expense.tripId, tripId));
}

export async function receiptsOf(tripId: string) {
  const rows = await db.select({ receipt: expense.receipt }).from(expense).where(eq(expense.tripId, tripId));
  return rows.flatMap((row) => (row.receipt ? [row.receipt] : []));
}

export async function settlements(tripId: string) {
  const rows = await db
    .select()
    .from(settlement)
    .where(eq(settlement.tripId, tripId))
    .orderBy(desc(settlement.settledAt), desc(settlement.id))
    .limit(limit);
  return rows.map(presentSettlement);
}

export async function settle(tripId: string, id: string, userId: string, input: NewSettlement) {
  return db.transaction(async (tx) => {
    await checkMembers(tx, tripId, [input.from, input.to]);
    await tx
      .insert(settlement)
      .values({ ...input, settledAt: new Date(input.settledAt), id, tripId, createdBy: userId })
      .onConflictDoNothing({ target: settlement.id });
    const [row] = await tx.select().from(settlement).where(eq(settlement.id, id));
    if (!row || row.tripId !== tripId) throw taken();
    return presentSettlement(row);
  });
}

export async function hasMoney(memberId: string) {
  const [paid] = await db
    .select({ id: expense.id })
    .from(expense)
    .where(eq(expense.paidBy, memberId))
    .limit(1);
  const [owes] = await db.select({ id: share.id }).from(share).where(eq(share.memberId, memberId)).limit(1);
  const [settled] = await db
    .select({ id: settlement.id })
    .from(settlement)
    .where(or(eq(settlement.from, memberId), eq(settlement.to, memberId)))
    .limit(1);
  return Boolean(paid ?? owes ?? settled);
}
