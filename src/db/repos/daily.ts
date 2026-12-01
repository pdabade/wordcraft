import type { DailyRow } from '@/src/domain/dailyWord';
import type { LocalDate } from '@/src/domain/dates';
import { getDb } from '../client';

export function listDaily(): DailyRow[] {
  return getDb().getAllSync<DailyRow>(
    'SELECT local_date AS localDate, word_id AS wordId, completed_at AS completedAt FROM daily_lesson ORDER BY local_date',
  );
}

/** OR IGNORE: the primary key makes a second mount of the screen harmless. */
export function assignWord(date: LocalDate, wordId: string): void {
  getDb().runSync('INSERT OR IGNORE INTO daily_lesson (local_date, word_id) VALUES (?, ?)', date, wordId);
}

export function moveUnfinished(from: LocalDate, to: LocalDate): void {
  getDb().runSync('UPDATE daily_lesson SET local_date = ? WHERE local_date = ? AND completed_at IS NULL', to, from);
}

/** Marks the lesson done and introduces the word in one transaction. */
export function completeLesson(date: LocalDate, wordId: string, now: number, dueOn: LocalDate): void {
  const db = getDb();
  db.withTransactionSync(() => {
    db.runSync('UPDATE daily_lesson SET completed_at = ? WHERE local_date = ? AND completed_at IS NULL', now, date);
    db.runSync(
      'INSERT OR IGNORE INTO word_progress (word_id, level, step, due_on, introduced_on) VALUES (?, 1, 0, ?, ?)',
      wordId,
      dueOn,
      date,
    );
  });
}
