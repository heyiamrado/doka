import { request } from '@/lib/api/client';
import { formWith } from '@/lib/api/upload';
import { AppError } from '@/lib/app-error';
import { newId } from '@/lib/ids';
import { db } from '@/lib/local-db';
import { enqueue, outbox, queued, type Handlers } from '@/lib/outbox';

import type { BudgetCategory, Expense, Settlement, Share } from '../domain/types';
import { rateFor } from './fx';
import { localMoney, writeExpense } from './local-money-repository';
import type { MoneyRepository } from './money-repository';

type Saved = Expense & { shares: Share[] };

const base = (tripId: string) => `/api/v1/trips/${tripId}`;

const bodyOf = (expense: Expense, shares: Share[], updatedAt: string) => ({
  title: expense.title,
  category: expense.category,
  amount: expense.amount,
  currency: expense.currency,
  rate: expense.rate,
  baseAmount: expense.baseAmount,
  paidBy: expense.paidBy,
  stopId: expense.stopId ?? null,
  spentAt: expense.spentAt,
  splitMethod: expense.splitMethod,
  shares: shares.map(({ id, memberId, amount, raw }) => ({
    id,
    memberId,
    amount,
    ...(raw === undefined ? {} : { raw }),
  })),
  updatedAt,
});

const sharesOf = (expenseId: string) =>
  Object.values(db.getState().shares).filter((share) => share.expenseId === expenseId);

const queueExpense = (expense: Expense, shares: Share[]) => {
  const updatedAt = new Date().toISOString();
  db.setState((state) => ({ expenses: { ...state.expenses, [expense.id]: { ...expense, updatedAt } } }));
  enqueue({
    tripId: expense.tripId,
    type: 'expense.upsert',
    key: expense.id,
    body: bodyOf(expense, shares, updatedAt),
  });
};

const isLocal = (uri?: string) => !!uri && !/^https?:/.test(uri);

const receiptKey = (id: string) => `${id}:receipt`;

const queueReceipt = (expense: Expense, before?: string) => {
  if (expense.receipt === before) return;
  const key = receiptKey(expense.id);
  if (isLocal(expense.receipt)) {
    enqueue({ tripId: expense.tripId, type: 'receipt.upload', key, body: { uri: expense.receipt } });
  } else if (!expense.receipt && before) {
    enqueue({ tripId: expense.tripId, type: 'receipt.delete', key, body: null });
  }
};

const dropReceipt = (id: string) =>
  outbox.setState(({ commands }) => ({
    commands: commands.filter((item) => item.key !== receiptKey(id) || item.status === 'failed'),
  }));

const byId = <T extends { id: string }>(rows: T[]) => Object.fromEntries(rows.map((row) => [row.id, row]));

function keep(tripId: string, remote: Saved[], payments: Settlement[]) {
  const waiting = queued(tripId);
  const mine = new Set(waiting.filter((item) => item.type !== 'expense.delete').map((item) => item.key));
  const gone = new Set(waiting.filter((item) => item.type === 'expense.delete').map((item) => item.key));
  db.setState((state) => {
    const local = Object.values(state.expenses).filter((expense) => expense.tripId === tripId);
    const kept = local.filter((expense) => mine.has(expense.id));
    const keptIds = new Set(kept.map((expense) => expense.id));
    const fresh = remote.filter((expense) => !keptIds.has(expense.id) && !gone.has(expense.id));
    const expenses = fresh.map(({ shares: _, ...expense }) => {
      const receipt = state.expenses[expense.id]?.receipt;
      return isLocal(receipt) ? { ...expense, receipt } : expense;
    });
    const trip = new Set([...local, ...remote].map((expense) => expense.id));
    const otherExpenses = Object.values(state.expenses).filter((expense) => expense.tripId !== tripId);
    const shares = Object.values(state.shares).filter(
      (share) => !trip.has(share.expenseId) || keptIds.has(share.expenseId),
    );
    const settlements = Object.values(state.settlements).filter(
      (item) => item.tripId !== tripId || mine.has(item.id),
    );
    return {
      expenses: byId([...otherExpenses, ...kept, ...expenses]),
      shares: byId([...shares, ...fresh.flatMap((expense) => expense.shares)]),
      settlements: byId([...settlements, ...payments.filter((item) => !mine.has(item.id))]),
    };
  });
}

const pulling = new Map<string, Promise<void>>();

async function pull(tripId: string) {
  const [remote, payments] = await Promise.all([
    request<Saved[]>(`${base(tripId)}/expenses`),
    request<Settlement[]>(`${base(tripId)}/settlements`),
  ]);
  keep(tripId, remote, payments);
}

function refresh(tripId: string) {
  const running =
    pulling.get(tripId) ??
    pull(tripId)
      .catch(() => undefined)
      .finally(() => pulling.delete(tripId));
  pulling.set(tripId, running);
  return running;
}

const keepBudgets = (tripId: string, budgets: BudgetCategory[], total?: number | null) => {
  db.setState((state) => {
    const trip = state.trips[tripId];
    const others = Object.values(state.budgets).filter((budget) => budget.tripId !== tripId);
    return {
      budgets: byId([...others, ...budgets]),
      ...(trip && total !== null ? { trips: { ...state.trips, [tripId]: { ...trip, budget: total } } } : {}),
    };
  });
  return budgets;
};

export const moneyCommands: Handlers = {
  'expense.upsert': ({ tripId, key, body }) =>
    request(`${base(tripId)}/expenses/${key}`, { method: 'PUT', body: JSON.stringify(body) }),
  'expense.delete': ({ tripId, key }) => request(`${base(tripId)}/expenses/${key}`, { method: 'DELETE' }),
  'receipt.upload': async ({ tripId, key, body }) =>
    request(`${base(tripId)}/expenses/${key.replace(':receipt', '')}/receipt`, {
      method: 'POST',
      body: await formWith('receipt', (body as { uri: string }).uri),
    }),
  'receipt.delete': ({ tripId, key }) =>
    request(`${base(tripId)}/expenses/${key.replace(':receipt', '')}/receipt`, { method: 'DELETE' }),
  'settlement.upsert': ({ tripId, key, body }) =>
    request(`${base(tripId)}/settlements/${key}`, { method: 'PUT', body: JSON.stringify(body) }),
};

export const apiMoney: MoneyRepository = {
  ...localMoney,

  async expenses(tripId) {
    await refresh(tripId);
    return localMoney.expenses(tripId);
  },

  async shares(tripId) {
    await refresh(tripId);
    return localMoney.shares(tripId);
  },

  async settlements(tripId) {
    await refresh(tripId);
    return localMoney.settlements(tripId);
  },

  async balances(tripId) {
    await refresh(tripId);
    return localMoney.balances(tripId);
  },

  async transfers(tripId) {
    await refresh(tripId);
    return localMoney.transfers(tripId);
  },

  async saveExpense(tripId, input, id = newId()) {
    const trip = db.getState().trips[tripId];
    if (!trip) throw new AppError('not-found', 'Trip not found');
    const saved = db.getState().expenses[id];
    const kept = saved?.currency === input.currency ? saved.rate : undefined;
    const expense = writeExpense(tripId, input, id, kept ?? (await rateFor(input.currency, trip.currency)));
    queueExpense(expense, sharesOf(expense.id));
    queueReceipt(expense, saved?.receipt);
    return expense;
  },

  async removeExpense(id) {
    const removed = await localMoney.removeExpense(id);
    dropReceipt(id);
    enqueue({ tripId: removed.expense.tripId, type: 'expense.delete', key: id, body: null });
    return removed;
  },

  async restoreExpense(removed) {
    await localMoney.restoreExpense(removed);
    queueExpense(removed.expense, removed.shares);
    queueReceipt(removed.expense);
  },

  async settle(tripId, transfer) {
    const settlement = await localMoney.settle(tripId, transfer);
    const { from, to, amount, settledAt } = settlement;
    enqueue({ tripId, type: 'settlement.upsert', key: settlement.id, body: { from, to, amount, settledAt } });
    return settlement;
  },

  async budgets(tripId) {
    return keepBudgets(tripId, await request<BudgetCategory[]>(`${base(tripId)}/budget`), null);
  },

  async saveBudget(tripId, input) {
    const saved = await request<BudgetCategory[]>(`${base(tripId)}/budget`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    keepBudgets(tripId, saved, input.total);
  },
};
