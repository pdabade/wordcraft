import { create } from 'zustand';
import { allWords, getWord } from '@/src/content';
import type { WordEntry } from '@/src/content/types';
import { assignWord, completeLesson, listDaily, moveUnfinished } from '@/src/db/repos/daily';
import { wordsWithSentences } from '@/src/db/repos/journal';
import { countDue, listProgress } from '@/src/db/repos/progress';
import { getSetting, setSetting } from '@/src/db/repos/settings';
import { decideToday } from '@/src/domain/dailyWord';
import { nudgeWordId } from '@/src/domain/journal';
import { addDays, todayKey, type LocalDate } from '@/src/domain/dates';
import { rescheduleAll } from '@/src/services/notifications';
import { computeStreak, type Streak } from '@/src/domain/streak';

interface TodayState {
  today: LocalDate;
  word: WordEntry | null;
  completed: boolean;
  bankComplete: boolean;
  streak: Streak;
  dueCount: number;
  /** Latest learned word with no sentence yet. */
  nudge: WordEntry | null;
  dayOffset: number;
  load: () => void;
  complete: () => void;
  shiftDay: (delta: number | null) => void;
}

const OFFSET_KEY = 'devDayOffset';
// The dev offset only exists in development builds.
const readOffset = (): number => (__DEV__ ? (getSetting<number>(OFFSET_KEY) ?? 0) : 0);

export const useToday = create<TodayState>((set, get) => ({
  today: todayKey(new Date()),
  word: null,
  completed: false,
  bankComplete: false,
  streak: { current: 0, longest: 0 },
  dueCount: 0,
  nudge: null,
  dayOffset: 0,

  load: () => {
    const dayOffset = readOffset();
    const today = todayKey(new Date(), dayOffset);
    const progress = listProgress();
    const seen = new Set(progress.map((p) => p.wordId));
    const decision = decideToday(today, listDaily(), seen, allWords());
    if (decision.kind === 'carryOver') moveUnfinished(decision.from, today);
    if (decision.kind === 'new') assignWord(today, decision.wordId);

    const rows = listDaily();
    const todays = rows.find((r) => r.localDate === today);
    set({
      today,
      dayOffset,
      word: todays ? (getWord(todays.wordId) ?? null) : null,
      completed: todays?.completedAt != null,
      bankComplete: decision.kind === 'bankComplete',
      streak: computeStreak(today, rows.filter((r) => r.completedAt != null).map((r) => r.localDate)),
      dueCount: countDue(today),
      nudge: getWord(nudgeWordId(progress, wordsWithSentences()) ?? '') ?? null,
    });
  },

  complete: () => {
    const { today, word, completed } = get();
    if (!word || completed) return;
    completeLesson(today, word.id, Date.now(), addDays(today, 1));
    get().load();
    void rescheduleAll();
  },

  shiftDay: (delta) => {
    setSetting(OFFSET_KEY, delta == null ? 0 : get().dayOffset + delta);
    get().load();
  },
}));
