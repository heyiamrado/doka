import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { kvStorage } from './kv-storage';

type AlertSettings = {
  budget: boolean;
  nearby: boolean;
  setBudget: (isOn: boolean) => void;
  setNearby: (isOn: boolean) => void;
};

export const useAlertSettings = create<AlertSettings>()(
  persist(
    (set) => ({
      budget: true,
      nearby: false,
      setBudget: (budget) => set({ budget }),
      setNearby: (nearby) => set({ nearby }),
    }),
    { name: 'alert-settings', storage: kvStorage },
  ),
);
