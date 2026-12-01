import { addDays, daysBetween, type LocalDate } from './dates';

export interface Streak {
  current: number;
  longest: number;
}

/** Consecutive completed days; counts from yesterday while today is still open. */
export function computeStreak(today: LocalDate, completedDates: readonly LocalDate[]): Streak {
  const done = new Set(completedDates);
  let day = done.has(today) ? today : addDays(today, -1);
  let current = 0;
  while (done.has(day)) {
    current++;
    day = addDays(day, -1);
  }

  const sorted = [...done].sort();
  let longest = 0;
  let run = 0;
  sorted.forEach((d, i) => {
    run = i > 0 && daysBetween(sorted[i - 1], d) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  });
  return { current, longest };
}
