import { create } from 'zustand';
import { allWords } from '@/src/content';
import { listAttempts, missedWords } from '@/src/db/repos/challenge';
import { listDaily } from '@/src/db/repos/daily';
import { countDue, listProgress } from '@/src/db/repos/progress';
import { MIN_INTRODUCED, summariseWeeks, type WeekSummary } from '@/src/domain/challenge';
import { lastDays, levelCounts, type DayDot } from '@/src/domain/dashboard';
import { isoWeekKey, type LocalDate } from '@/src/domain/dates';
import { runwayWarning } from '@/src/domain/runway';
import { computeStreak, type Streak } from '@/src/domain/streak';

interface ProgressState {
  streak: Streak;
  introduced: number;
  dueToday: number;
  levels: [number, number, number, number];
  days: DayDot[];
  weekKey: string;
  canChallenge: boolean;
  thisWeek: WeekSummary | null;
  /** Missed words of this week's latest attempt. */
  reviseThese: string[];
  /** Set only when fewer than 30 unseen words remain. */
  runway: string | null;
  weeks: WeekSummary[];
  load: (today: LocalDate) => void;
}

export const useProgress = create<ProgressState>((set) => ({
  streak: { current: 0, longest: 0 },
  introduced: 0,
  dueToday: 0,
  levels: [0, 0, 0, 0],
  days: [],
  weekKey: '',
  canChallenge: false,
  thisWeek: null,
  reviseThese: [],
  runway: null,
  weeks: [],
  load: (today) => {
    const progress = listProgress();
    const completed = listDaily()
      .filter((r) => r.completedAt != null)
      .map((r) => r.localDate);
    const weekKey = isoWeekKey(today);
    const weeks = summariseWeeks(listAttempts());
    const thisWeek = weeks.find((w) => w.weekKey === weekKey) ?? null;
    set({
      streak: computeStreak(today, completed),
      introduced: progress.length,
      dueToday: countDue(today),
      levels: levelCounts(progress.map((p) => p.level)),
      days: lastDays(today, completed),
      weekKey,
      canChallenge: progress.length >= MIN_INTRODUCED,
      thisWeek,
      reviseThese: thisWeek ? missedWords(thisWeek.latest.id) : [],
      weeks,
      runway: runwayWarning(allWords().length, progress.length),
    });
  },
}));
