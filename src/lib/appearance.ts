import { useEffect } from 'react';
import { Appearance } from 'react-native';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { kvStorage } from './kv-storage';

export type Mode = 'auto' | 'light' | 'dark';

type AppearanceState = {
  mode: Mode;
  setMode: (mode: Mode) => void;
};

export const useAppearance = create<AppearanceState>()(
  persist(
    (set) => ({
      mode: 'auto',
      setMode: (mode) => set({ mode }),
    }),
    { name: 'appearance', storage: kvStorage },
  ),
);

export function useApplyAppearance() {
  const mode = useAppearance((state) => state.mode);

  useEffect(() => {
    Appearance.setColorScheme?.(mode);
  }, [mode]);
}
