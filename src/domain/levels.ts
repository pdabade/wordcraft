import { daysBetween, shortDate, weekday, type LocalDate } from './dates';

export const LEVEL_NAMES = ['Introduced', 'Familiar', 'Remembered', 'Mastered'] as const;

/** 1-based level from word_progress.level. */
export function levelName(level: number): string {
  return LEVEL_NAMES[level - 1] ?? LEVEL_NAMES[0];
}

/** When the word returns: "today", "tomorrow", a weekday within the week, else "9 Dec". */
export function dueLabel(today: LocalDate, dueOn: LocalDate): string {
  const n = daysBetween(today, dueOn);
  if (n <= 0) return 'today';
  if (n === 1) return 'tomorrow';
  if (n < 7) return weekday(dueOn).slice(0, 3);
  return shortDate(dueOn);
}
