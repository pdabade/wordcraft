import { create } from 'zustand';
import { getWord } from '@/src/content';
import type { WordEntry } from '@/src/content/types';
import { addEntry, hasCheckedSentence } from '@/src/db/repos/journal';
import { listDueProgress, listProgress, type FullProgress } from '@/src/db/repos/progress';
import { recordReview } from '@/src/db/repos/reviews';
import type { LocalDate } from '@/src/domain/dates';
import { buildQueue } from '@/src/domain/queue';
import { buildQuestion, exercisesFor, type Question } from '@/src/domain/questions';
import { rescheduleAll } from '@/src/services/notifications';
import { allowedRatings, applyReview, type Exercise, type Rating, type ReviewInput } from '@/src/domain/srs';

interface Item {
  progress: FullProgress;
  word: WordEntry;
  exercises: Exercise[];
  questions: Question[];
}

/** answering a question; answered (explanation and ratings shown); done (summary). */
type Phase = 'answering' | 'answered' | 'done';

interface SessionState {
  today: LocalDate;
  items: Item[];
  index: number;
  /** Which question of the current item (Mastered checks have two). */
  sub: number;
  phase: Phase;
  /** Option chosen for the current question; null for a sentence. */
  chosen: number | null;
  allCorrect: boolean;
  sentenceChecked: boolean;
  reviewed: number;
  start: (today: LocalDate) => void;
  reset: () => void;
  choose: (optionIndex: number) => void;
  saveSentence: (text: string, allTicked: boolean) => void;
  nextQuestion: () => void;
  ratings: () => Rating[];
  preview: (rating: Rating) => LocalDate;
  rate: (rating: Rating) => void;
}

const fresh = { sub: 0, phase: 'answering' as Phase, chosen: null, allCorrect: true, sentenceChecked: false };

export const useReviewSession = create<SessionState>((set, get) => {
  const current = (): Item => get().items[get().index];
  const reviewInput = (rating: Rating): ReviewInput => {
    const it = current();
    const s = get();
    const exercise = it.exercises[s.sub];
    const correct = exercise === 'sentence' ? s.sentenceChecked : s.allCorrect;
    return { exercise, correct, rating, hasCheckedSentence: s.sentenceChecked || hasCheckedSentence(it.word.id) };
  };

  return {
    today: '',
    items: [],
    index: 0,
    reviewed: 0,
    ...fresh,

    start: (today) => {
      const introduced = listProgress().flatMap((p) => getWord(p.wordId) ?? []);
      const items = buildQueue(listDueProgress(today), today).flatMap((progress): Item[] => {
        const word = getWord(progress.wordId);
        if (!word) return []; // word removed from content: progress kept but hidden
        const exercises = exercisesFor(progress);
        const questions = exercises.map((e, i) => buildQuestion(e, word, introduced, `${word.id}:${today}:${i}`));
        return [{ progress, word, exercises, questions }];
      });
      set({ today, items, index: 0, reviewed: 0, ...fresh, phase: items.length ? 'answering' : 'done' });
    },

    reset: () => set({ items: [], index: 0, reviewed: 0, ...fresh }),

    choose: (optionIndex) => {
      const q = current().questions[get().sub];
      if (q.kind === 'sentence' || get().phase !== 'answering') return;
      set({ chosen: optionIndex, phase: 'answered', allCorrect: get().allCorrect && q.options[optionIndex].correct });
    },

    saveSentence: (text, allTicked) => {
      addEntry(current().word.id, text.trim(), allTicked, 'review', Date.now());
      set({ sentenceChecked: allTicked, phase: 'answered' });
    },

    /** Mastered checks: move to the usage question after a right first answer. */
    nextQuestion: () => set({ sub: get().sub + 1, phase: 'answering', chosen: null }),

    ratings: () => {
      const it = current();
      const exercise = it.exercises[get().sub];
      return allowedRatings(exercise, exercise === 'sentence' ? true : get().allCorrect);
    },

    preview: (rating) => applyReview(current().progress, reviewInput(rating), get().today).dueOn,

    rate: (rating) => {
      const it = current();
      const input = reviewInput(rating);
      const after = applyReview(it.progress, input, get().today);
      recordReview({ wordId: it.word.id, before: it.progress, after, exercise: input.exercise, correct: input.correct, rating, today: get().today, now: Date.now() });
      void rescheduleAll();
      const index = get().index + 1;
      set({ index, reviewed: get().reviewed + 1, ...fresh, phase: index < get().items.length ? 'answering' : 'done' });
    },
  };
});
