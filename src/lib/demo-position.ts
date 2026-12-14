import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { kvStorage } from './kv-storage';

export type Teleport = { placeId: string; lat: number; lng: number };

type DemoPosition = {
  teleport?: Teleport;
  setTeleport: (teleport?: Teleport) => void;
};

export const useDemoPosition = create<DemoPosition>()(
  persist(
    (set) => ({
      teleport: undefined,
      setTeleport: (teleport) => set({ teleport }),
    }),
    { name: 'demo-position', storage: kvStorage },
  ),
);
