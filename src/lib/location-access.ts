import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { kvStorage } from './kv-storage';

export type Access = 'unknown' | 'granted' | 'denied';

type LocationAccess = {
  access: Access;
  setAccess: (access: Access) => void;
};

export const useLocationAccess = create<LocationAccess>()(
  persist(
    (set) => ({
      access: 'unknown',
      setAccess: (access) => set({ access }),
    }),
    { name: 'location-access', storage: kvStorage },
  ),
);
