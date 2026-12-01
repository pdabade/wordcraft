import type { Answer, Attempt } from '@/src/domain/challenge';
import type { LocalDate } from '@/src/domain/dates';
import { getDb } from '../client';

export function startAttempt(weekKey: string, total: number, now: number): number {
  return getDb().runSync('INSERT INTO challenge_attempt (week_key, started_at, total) VALUES (?, ?, ?)', weekKey, now, total).lastInsertRowId;
}

export function countAttempts(weekKey: string): number {
  return getDb().getFirstSync<{ n: number }>('SELECT COUNT(*) AS n FROM challenge_attempt WHERE week_key = ?', weekKey)?.n ?? 0;
}

/**
 * Saves the answers and score, and pulls missed words due tomorrow, in one transaction.
 * Never touches step or level: the challenge does not move the ladder.
 */
export function finishAttempt(id: number, answers: readonly Answer[], score: number, missed: readonly string[], tomorrow: LocalDate, now: number): void {
  const db = getDb();
  db.withTransactionSync(() => {
    for (const a of answers) {
      db.runSync('INSERT INTO challenge_answer (attempt_id, word_id, exercise, correct) VALUES (?, ?, ?, ?)', id, a.wordId, a.exercise, a.correct ? 1 : 0);
    }
    db.runSync('UPDATE challenge_attempt SET score = ?, completed_at = ? WHERE id = ?', score, now, id);
    for (const wordId of missed) {
      db.runSync('UPDATE word_progress SET due_on = ? WHERE word_id = ? AND due_on > ?', tomorrow, wordId, tomorrow);
    }
  });
}

export function listAttempts(): Attempt[] {
  return getDb().getAllSync<Attempt>(
    `SELECT id, week_key AS weekKey, started_at AS startedAt, completed_at AS completedAt, score, total
     FROM challenge_attempt ORDER BY started_at`,
  );
}

/** Distinct words answered wrong in an attempt, in answer order. */
export function missedWords(attemptId: number): string[] {
  return getDb()
    .getAllSync<{ wordId: string }>(
      'SELECT word_id AS wordId FROM challenge_answer WHERE attempt_id = ? AND correct = 0 GROUP BY word_id ORDER BY MIN(rowid)',
      attemptId,
    )
    .map((r) => r.wordId);
}
