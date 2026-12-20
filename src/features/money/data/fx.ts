import { persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

import { request } from '@/lib/api/client';
import { AppError } from '@/lib/app-error';
import { kvStorage } from '@/lib/kv-storage';
import { demoRate } from '@/lib/local-db/rates';

type Known = { rate: number; asOf: string };

export const rates = createStore<{ pairs: Record<string, Known> }>()(
  persist(() => ({ pairs: {} as Record<string, Known> }), {
    name: 'fx-rates',
    version: 1,
    storage: kvStorage,
  }),
);

export async function rateFor(from: string, to: string) {
  if (from === to) return 1;
  const pair = `${from}:${to}`;
  try {
    const known = await request<Known>(`/api/v1/fx?base=${from}&quote=${to}`);
    rates.setState(({ pairs }) => ({ pairs: { ...pairs, [pair]: known } }));
    return known.rate;
  } catch (error) {
    if (error instanceof AppError && error.code === 'validation') throw error;
    const rate = rates.getState().pairs[pair]?.rate ?? demoRate(from, to);
    if (!rate) throw new AppError('network', `No ${from} rate yet. Connect once to get it.`);
    return rate;
  }
}
