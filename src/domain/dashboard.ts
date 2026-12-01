import { addDays, type LocalDate } from './dates';

/** Counts for levels 1-4. */
export function levelCounts(levels: readonly number[]): [number, number, number, number] {
  const c: [number, number, number, number] = [0, 0, 0, 0];
  for (const l of levels) if (l >= 1 && l <= 4) c[l - 1]++;
  return c;
}

export interface DayDot {
  date: LocalDate;
  done: boolean;
  isToday: boolean;
}

/** The last `n` days, oldest first, marking days with a completed lesson. */
export function lastDays(today: LocalDate, completed: readonly LocalDate[], n = 14): DayDot[] {
  const done = new Set(completed);
  return Array.from({ length: n }, (_, i) => {
    const date = addDays(today, i - n + 1);
    return { date, done: done.has(date), isToday: date === today };
  });
}
