import { request } from '@/lib/api/client';
import { db } from '@/lib/local-db';

import type { BudgetCategory } from '../domain/types';
import { localMoney } from './local-money-repository';
import type { MoneyRepository } from './money-repository';

const path = (tripId: string) => `/api/v1/trips/${tripId}/budget`;

const keepBudgets = (tripId: string, budgets: BudgetCategory[], total?: number | null) => {
  db.setState((state) => {
    const trip = state.trips[tripId];
    const others = Object.values(state.budgets).filter((budget) => budget.tripId !== tripId);
    return {
      budgets: Object.fromEntries([...others, ...budgets].map((budget) => [budget.id, budget])),
      ...(trip && total !== null ? { trips: { ...state.trips, [tripId]: { ...trip, budget: total } } } : {}),
    };
  });
  return budgets;
};

export const apiMoney: MoneyRepository = {
  ...localMoney,

  async budgets(tripId) {
    return keepBudgets(tripId, await request<BudgetCategory[]>(path(tripId)), null);
  },

  async saveBudget(tripId, input) {
    const saved = await request<BudgetCategory[]>(path(tripId), {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    keepBudgets(tripId, saved, input.total);
  },
};
