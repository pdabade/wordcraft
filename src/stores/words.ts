import { create } from 'zustand';
import { listProgress, type ProgressRow } from '@/src/db/repos/progress';

interface WordsState {
  items: ProgressRow[];
  load: () => void;
}

export const useWords = create<WordsState>((set) => ({
  items: [],
  load: () => set({ items: listProgress() }),
}));
