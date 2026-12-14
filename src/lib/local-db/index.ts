import Storage from 'expo-sqlite/kv-store';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

import { createSeed, type Tables } from './seed';

export { latency } from './latency';
export { demoUserId, isoDate, type MemberRecord, type Tables } from './seed';

const storage = createJSONStorage(() => ({
  getItem: (key: string) => Storage.getItemSync(key),
  setItem: (key: string, value: string) => Storage.setItemSync(key, value),
  removeItem: (key: string) => {
    Storage.removeItemSync(key);
  },
}));

export const db = createStore<Tables>()(
  persist(() => createSeed(), { name: 'local-db', version: 2, storage, migrate: () => createSeed() }),
);

export const resetToSeed = () => db.setState(createSeed(), true);
