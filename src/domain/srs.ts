import { addDays, type LocalDate } from './dates';

export const LADDER = [1, 3, 7, 14, 30, 60, 120] as const;
/** The 30-day review. Words that are not Mastered stop here; 60 and 120 are for Mastered words. */
export const MASTERY_STEP = 4;
const REMEMBERED_STEP = 2; // the 7-day review
const LAST_STEP = LADDER.length - 1;

export const Level = { Introduced: 1, Familiar: 2, Remembered: 3, Mastered: 4 } as const;

export type Exercise = 'recall' | 'context' | 'cloze' | 'sentence';
export type Rating = 'easy' | 'hard' | 'forgot';

export interface Progress {
  level: number;
  step: number;
  dueOn: LocalDate;
  masteredOn: LocalDate | null;
  reviewCount: number;
  lapseCount: number;
}

export interface ReviewInput {
  /** The exercise that decides the level; for a Mastered check, the usage question. */
  exercise: Exercise;
  /** Every answer in this review was right (for a sentence: every checklist box ticked). */
  correct: boolean;
  rating: Rating;
  hasCheckedSentence: boolean;
}

/** A wrong objective answer is always Forgot; only the sentence exercise is self-rated. */
export function allowedRatings(exercise: Exercise, correct: boolean): Rating[] {
  if (exercise === 'sentence') return ['forgot', 'hard', 'easy'];
  return correct ? ['hard', 'easy'] : ['forgot'];
}

function earnedLevel(p: Progress, r: ReviewInput): number {
  if (!r.correct) return p.level;
  if (p.level === Level.Introduced && r.exercise === 'recall') return Level.Familiar;
  if (p.level === Level.Familiar && (r.exercise === 'context' || r.exercise === 'cloze') && p.step >= REMEMBERED_STEP) {
    return Level.Remembered;
  }
  if (p.level === Level.Remembered && p.step >= MASTERY_STEP && r.hasCheckedSentence) return Level.Mastered;
  return p.level;
}

export function applyReview(p: Progress, r: ReviewInput, today: LocalDate): Progress {
  const forgot = r.rating === 'forgot' || (r.exercise !== 'sentence' && !r.correct);
  const base = { ...p, reviewCount: p.reviewCount + 1 };

  if (forgot) {
    const wasMastered = p.level === Level.Mastered;
    return {
      ...base,
      level: wasMastered ? Level.Remembered : Math.max(Level.Introduced, p.level - 1),
      step: wasMastered ? REMEMBERED_STEP : Math.max(0, p.step - 2),
      dueOn: addDays(today, 1),
      masteredOn: wasMastered ? null : p.masteredOn,
      lapseCount: p.lapseCount + 1,
    };
  }

  const level = earnedLevel(p, r);
  const cap = level === Level.Mastered ? LAST_STEP : MASTERY_STEP;
  const step = Math.min(r.rating === 'easy' ? p.step + 1 : p.step, cap);
  return {
    ...base,
    level,
    step,
    dueOn: addDays(today, LADDER[step]),
    masteredOn: level === Level.Mastered && p.level !== Level.Mastered ? today : p.masteredOn,
  };
}
