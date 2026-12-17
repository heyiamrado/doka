import { create } from 'zustand';

export const useSeen = create<{ ids: string[]; see: (id: string) => void }>((set) => ({
  ids: [],
  see: (id) => set((state) => (state.ids.includes(id) ? state : { ids: [...state.ids, id] })),
}));
