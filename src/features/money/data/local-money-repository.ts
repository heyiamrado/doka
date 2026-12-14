import { AppError } from '@/lib/app-error';
import { newId } from '@/lib/ids';
import { db, latency } from '@/lib/local-db';
import { convert, demoRate } from '@/lib/local-db/rates';

import { balances, transfers } from '../domain/balances';
import { allocate, checkSplit, weightsOf } from '../domain/split';
import type { Expense, Share } from '../domain/types';
import type { MoneyRepository } from './money-repository';

const tripExpenses = (tripId: string) =>
  Object.values(db.getState().expenses)
    .filter((expense) => expense.tripId === tripId)
    .sort((a, b) => b.spentAt.localeCompare(a.spentAt));

const tripShares = (tripId: string) => {
  const ids = new Set(tripExpenses(tripId).map((expense) => expense.id));
  return Object.values(db.getState().shares).filter((share) => ids.has(share.expenseId));
};

const tripSettlements = (tripId: string) =>
  Object.values(db.getState().settlements)
    .filter((settlement) => settlement.tripId === tripId)
    .sort((a, b) => b.settledAt.localeCompare(a.settledAt));

const tripBalances = (tripId: string) => {
  const memberIds = Object.values(db.getState().members)
    .filter((member) => member.tripId === tripId)
    .map((member) => member.id);
  return balances(memberIds, tripExpenses(tripId), tripShares(tripId), tripSettlements(tripId));
};

const withoutShares = (shares: Record<string, Share>, expenseId: string) =>
  Object.fromEntries(Object.entries(shares).filter(([, share]) => share.expenseId !== expenseId));

export const localMoney: MoneyRepository = {
  async expenses(tripId) {
    await latency();
    return tripExpenses(tripId);
  },

  async shares(tripId) {
    await latency();
    return tripShares(tripId);
  },

  async settlements(tripId) {
    await latency();
    return tripSettlements(tripId);
  },

  async balances(tripId) {
    await latency();
    return tripBalances(tripId);
  },

  async transfers(tripId) {
    await latency();
    return transfers(tripBalances(tripId));
  },

  async saveExpense(tripId, input, id = newId()) {
    await latency();
    const trip = db.getState().trips[tripId];
    if (!trip) throw new AppError('not-found', 'Trip not found');
    const rate = demoRate(input.currency, trip.currency);
    if (!rate) throw new AppError('validation', `No demo rate for ${input.currency} yet.`);
    if (input.amount <= 0 || !checkSplit(input.amount, input.split).isValid) {
      throw new AppError('validation', 'The split does not add up.');
    }
    const baseAmount = convert(input.amount, input.currency, trip.currency, rate);
    const { split, ...fields } = input;
    const expense: Expense = { id, tripId, ...fields, rate, baseAmount, splitMethod: split.method };
    const weights = weightsOf(split);
    const shares = Object.entries(allocate(baseAmount, weights)).map(([memberId, amount]): Share => ({
      id: newId(),
      expenseId: id,
      memberId,
      amount,
      raw: split.method === 'equal' ? undefined : weights[memberId],
    }));
    db.setState((state) => ({
      expenses: { ...state.expenses, [id]: expense },
      shares: {
        ...withoutShares(state.shares, id),
        ...Object.fromEntries(shares.map((share) => [share.id, share])),
      },
    }));
    return expense;
  },

  async removeExpense(id) {
    await latency();
    const expense = db.getState().expenses[id];
    if (!expense) throw new AppError('not-found', 'Expense not found');
    const shares = Object.values(db.getState().shares).filter((share) => share.expenseId === id);
    db.setState((state) => {
      const { [id]: _, ...expenses } = state.expenses;
      return { expenses, shares: withoutShares(state.shares, id) };
    });
    return { expense, shares };
  },

  async restoreExpense({ expense, shares }) {
    await latency();
    db.setState((state) => ({
      expenses: { ...state.expenses, [expense.id]: expense },
      shares: { ...state.shares, ...Object.fromEntries(shares.map((share) => [share.id, share])) },
    }));
  },

  async settle(tripId, transfer) {
    await latency();
    const settlement = { id: newId(), tripId, ...transfer, settledAt: new Date().toISOString() };
    db.setState((state) => ({ settlements: { ...state.settlements, [settlement.id]: settlement } }));
    return settlement;
  },

  async budgets(tripId) {
    await latency();
    return Object.values(db.getState().budgets).filter((budget) => budget.tripId === tripId);
  },

  async saveBudget(tripId, { total, rows }) {
    await latency();
    const trip = db.getState().trips[tripId];
    if (!trip) throw new AppError('not-found', 'Trip not found');
    const kept = Object.values(db.getState().budgets).filter((budget) => budget.tripId !== tripId);
    const next = rows.map((row) => ({ id: `budget-${tripId}-${row.category}`, tripId, ...row }));
    db.setState((state) => ({
      trips: { ...state.trips, [tripId]: { ...trip, budget: total } },
      budgets: Object.fromEntries([...kept, ...next].map((budget) => [budget.id, budget])),
    }));
  },
};
