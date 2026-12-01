import type { LocalDate } from '@/src/domain/dates';
import { LADDER, type Exercise, type Progress, type Rating } from '@/src/domain/srs';
import { getDb } from '../client';

export interface ReviewRecord {
  wordId: string;
  before: Progress;
  after: Progress;
  exercise: Exercise;
  correct: boolean;
  rating: Rating;
  today: LocalDate;
  now: number;
}

/** Updates the word and logs the review in one transaction. */
export function recordReview(r: ReviewRecord): void {
  const db = getDb();
  const a = r.after;
  db.withTransactionSync(() => {
    db.runSync(
      `UPDATE word_progress SET level = ?, step = ?, due_on = ?, mastered_on = ?, review_count = ?, lapse_count = ?, last_reviewed_at = ?
       WHERE word_id = ?`,
      a.level,
      a.step,
      a.dueOn,
      a.masteredOn,
      a.reviewCount,
      a.lapseCount,
      r.now,
      r.wordId,
    );
    db.runSync(
      `INSERT INTO review_log (word_id, reviewed_at, local_date, exercise, correct, rating, level_before, level_after, interval_days)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      r.wordId,
      r.now,
      r.today,
      r.exercise,
      r.correct ? 1 : 0,
      r.rating,
      r.before.level,
      a.level,
      r.rating === 'forgot' ? 1 : LADDER[a.step],
    );
  });
}
