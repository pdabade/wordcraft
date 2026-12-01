import type { LocalDate } from '@/src/domain/dates';
import { getDb } from '../client';

export interface ProgressRow {
  wordId: string;
  level: number;
  dueOn: LocalDate;
  introducedOn: LocalDate;
}

export function listProgress(): ProgressRow[] {
  return getDb().getAllSync<ProgressRow>(
    `SELECT word_id AS wordId, level, due_on AS dueOn, introduced_on AS introducedOn
     FROM word_progress ORDER BY introduced_on DESC`,
  );
}

export function countDue(today: LocalDate): number {
  return getDb().getFirstSync<{ n: number }>('SELECT COUNT(*) AS n FROM word_progress WHERE due_on <= ?', today)?.n ?? 0;
}
