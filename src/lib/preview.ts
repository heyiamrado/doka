import { create } from 'zustand';

type Preview = {
  isViewer: boolean;
  setViewer: (isViewer: boolean) => void;
};

export const usePreview = create<Preview>()((set) => ({
  isViewer: false,
  setViewer: (isViewer) => set({ isViewer }),
}));
