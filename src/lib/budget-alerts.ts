import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { kvStorage } from './kv-storage';

type Level = 'ok' | 'warning' | 'over';

type BudgetAlerts = {
  reached: Record<string, Level>;
  reach: (key: string, level: Level) => void;
};

export const useBudgetAlerts = create<BudgetAlerts>()(
  persist(
    (set) => ({
      reached: {},
      reach: (key, level) => set((state) => ({ reached: { ...state.reached, [key]: level } })),
    }),
    { name: 'budget-alerts', storage: kvStorage },
  ),
);
