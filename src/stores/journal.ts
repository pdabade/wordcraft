import { create } from 'zustand';
import { allWords } from '@/src/content';
import { addEntry, deleteEntry, getEntry, listEntries, updateEntry, type JournalEntry, type JournalSource } from '@/src/db/repos/journal';

interface JournalState {
  /** Every entry, newest first; word pages and counts read from this. */
  all: JournalEntry[];
  /** Entries matching `term`. */
  results: JournalEntry[];
  term: string;
  load: () => void;
  setTerm: (term: string) => void;
  get: (id: number) => JournalEntry | null;
  save: (e: { id?: number; wordId: string; text: string; selfChecked: boolean; source: JournalSource }) => void;
  remove: (id: number) => void;
}

const search = (term: string): JournalEntry[] => {
  const t = term.trim().toLowerCase();
  const ids = t ? allWords().filter((w) => w.word.toLowerCase().includes(t)).map((w) => w.id) : [];
  return listEntries(term, ids);
};

export const useJournal = create<JournalState>((set, get) => ({
  all: [],
  results: [],
  term: '',
  load: () => set({ all: listEntries(), results: search(get().term) }),
  setTerm: (term) => set({ term, results: search(term) }),
  get: (id) => getEntry(id),
  save: ({ id, wordId, text, selfChecked, source }) => {
    if (id == null) addEntry(wordId, text.trim(), selfChecked, source, Date.now());
    else updateEntry(id, text.trim(), selfChecked, Date.now());
    get().load();
  },
  remove: (id) => {
    deleteEntry(id);
    get().load();
  },
}));
