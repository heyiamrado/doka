import { persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

import { kvStorage } from '@/lib/kv-storage';

import { createSeed, type Tables } from './seed';

export { latency } from './latency';
export { demoUserId, isoDate, type MemberRecord, type Tables } from './seed';

export const db = createStore<Tables>()(
  persist(() => createSeed(), {
    name: 'local-db',
    version: 11,
    storage: kvStorage,
    migrate: () => createSeed(),
  }),
);

export const resetToSeed = () => db.setState(createSeed(), true);
