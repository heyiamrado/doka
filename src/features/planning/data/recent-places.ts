import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { kvStorage } from '@/lib/kv-storage';

import { addRecent } from '../domain/recent';
import type { Place } from '../domain/types';

type RecentPlaces = {
  byUser: Record<string, Place[]>;
  add: (userId: string, place: Place) => void;
  clear: (userId: string) => void;
};

export const useRecentStore = create<RecentPlaces>()(
  persist(
    (set) => ({
      byUser: {},
      add: (userId, place) =>
        set((state) => ({
          byUser: { ...state.byUser, [userId]: addRecent(state.byUser[userId] ?? [], place) },
        })),
      clear: (userId) => set((state) => ({ byUser: { ...state.byUser, [userId]: [] } })),
    }),
    { name: 'recent-places', storage: kvStorage },
  ),
);
