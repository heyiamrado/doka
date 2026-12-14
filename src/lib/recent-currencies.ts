import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { kvStorage } from './kv-storage';

type RecentCurrencies = {
  codes: string[];
  add: (code: string) => void;
};

export const useRecentCurrencies = create<RecentCurrencies>()(
  persist(
    (set) => ({
      codes: [],
      add: (code) =>
        set((state) => ({ codes: [code, ...state.codes.filter((item) => item !== code)].slice(0, 5) })),
    }),
    { name: 'recent-currencies', storage: kvStorage },
  ),
);
