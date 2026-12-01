import type { LocalDate } from './dates';

export const SESSION_CAP = 12;

/** Due words, most overdue first, then lowest level. */
export function buildQueue<T extends { wordId: string; dueOn: LocalDate; level: number }>(rows: readonly T[], today: LocalDate): T[] {
  return rows
    .filter((r) => r.dueOn <= today)
    .sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.level - b.level || a.wordId.localeCompare(b.wordId))
    .slice(0, SESSION_CAP);
}
