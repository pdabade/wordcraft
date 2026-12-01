import type { LocalDate } from '@/src/domain/dates';
import type { Progress } from '@/src/domain/srs';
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

export type FullProgress = ProgressRow & Progress;

/** Words due on or before today, with everything the SRS needs. */
export function listDueProgress(today: LocalDate): FullProgress[] {
  return getDb().getAllSync<FullProgress>(
    `SELECT word_id AS wordId, level, step, due_on AS dueOn, introduced_on AS introducedOn, mastered_on AS masteredOn,
            review_count AS reviewCount, lapse_count AS lapseCount
     FROM word_progress WHERE due_on <= ?`,
    today,
  );
}

/** Word ids with a Forgot rating, most recent first. */
export function recentForgotIds(): string[] {
  return getDb()
    .getAllSync<{ wordId: string }>(
      `SELECT word_id AS wordId FROM review_log WHERE rating = 'forgot' GROUP BY word_id ORDER BY MAX(reviewed_at) DESC`,
    )
    .map((r) => r.wordId);
}
