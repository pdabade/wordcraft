import type { LocalDate } from './dates';

export interface DailyRow {
  localDate: LocalDate;
  wordId: string;
  completedAt: number | null;
}

export type TodayDecision =
  | { kind: 'existing'; wordId: string }
  | { kind: 'carryOver'; wordId: string; from: LocalDate }
  | { kind: 'new'; wordId: string }
  | { kind: 'bankComplete' };

/**
 * Picks today's word. An unfinished earlier lesson moves to today so a missed day skips nothing;
 * otherwise the lowest unseen seq is taken.
 */
export function decideToday(
  today: LocalDate,
  rows: readonly DailyRow[],
  seenIds: ReadonlySet<string>,
  words: readonly { id: string; seq: number }[],
): TodayDecision {
  const todays = rows.find((r) => r.localDate === today);
  if (todays) return { kind: 'existing', wordId: todays.wordId };

  const unfinished = rows
    .filter((r) => r.completedAt == null && r.localDate < today)
    .sort((a, b) => (a.localDate < b.localDate ? 1 : -1))[0];
  if (unfinished) return { kind: 'carryOver', wordId: unfinished.wordId, from: unfinished.localDate };

  const assigned = new Set(rows.map((r) => r.wordId));
  const next = [...words]
    .sort((a, b) => a.seq - b.seq)
    .find((w) => !seenIds.has(w.id) && !assigned.has(w.id));
  return next ? { kind: 'new', wordId: next.id } : { kind: 'bankComplete' };
}
