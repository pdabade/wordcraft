import { addDays, type LocalDate } from './dates';
import { shuffle } from './rng';
import type { Exercise } from './srs';

export const MIN_QUESTIONS = 5;
export const MAX_QUESTIONS = 10;
export const MIN_INTRODUCED = 5;
const MAX_WEAK = 3;

type ChallengeExercise = Exclude<Exercise, 'sentence'>;

/** Weakest words first, then words introduced in the last 7 days, newest first. */
export function buildPool(
  today: LocalDate,
  progress: readonly { wordId: string; introducedOn: LocalDate }[],
  recentForgot: readonly string[],
): string[] {
  const since = addDays(today, -6);
  const recent = progress
    .filter((p) => p.introducedOn >= since && p.introducedOn <= today)
    .sort((a, b) => b.introducedOn.localeCompare(a.introducedOn))
    .map((p) => p.wordId);
  const weak = recentForgot.filter((id) => !recent.includes(id)).slice(0, MAX_WEAK);
  return [...weak, ...recent];
}

/** False when no word qualifies this week, so the challenge would have no questions. */
export function hasChallengePool(
  today: LocalDate,
  progress: readonly { wordId: string; introducedOn: LocalDate }[],
  recentForgot: readonly string[],
): boolean {
  return buildPool(today, progress, recentForgot).length > 0;
}

export interface PlannedQuestion {
  wordId: string;
  exercise: ChallengeExercise;
}

/** 5-10 questions, about 40% meaning, 30% context, 30% blank; a word asked twice gets a different type. */
export function planQuestions(pool: readonly string[], seed: string): PlannedQuestion[] {
  if (pool.length === 0) return [];
  const n = Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, pool.length));
  const words = pool.slice(0, n);
  const recall = Math.round(n * 0.4);
  const context = Math.round(n * 0.3);
  const types = shuffle<ChallengeExercise>(
    [...Array<ChallengeExercise>(recall).fill('recall'), ...Array<ChallengeExercise>(context).fill('context'), ...Array<ChallengeExercise>(n - recall - context).fill('cloze')],
    `${seed}:types`,
  );

  const used = new Map<string, Set<ChallengeExercise>>();
  const plan: PlannedQuestion[] = [];
  for (let i = 0; i < n; i++) {
    const wordId = words[i % words.length];
    const seen = used.get(wordId) ?? new Set();
    const pick = types.findIndex((t) => !seen.has(t));
    const [exercise] = types.splice(pick === -1 ? 0 : pick, 1);
    seen.add(exercise);
    used.set(wordId, seen);
    plan.push({ wordId, exercise });
  }
  return shuffle(plan, `${seed}:order`);
}

export interface Answer {
  wordId: string;
  exercise: ChallengeExercise;
  correct: boolean;
}

export interface Result {
  score: number;
  total: number;
  /** Words with any wrong answer, in question order. */
  missed: string[];
}

export function scoreAnswers(answers: readonly Answer[]): Result {
  return {
    score: answers.filter((a) => a.correct).length,
    total: answers.length,
    missed: [...new Set(answers.filter((a) => !a.correct).map((a) => a.wordId))],
  };
}

export interface Attempt {
  id: number;
  weekKey: string;
  startedAt: number;
  completedAt: number | null;
  score: number | null;
  total: number;
}

export interface WeekSummary {
  weekKey: string;
  best: Attempt;
  latest: Attempt;
}

/** Best and latest completed attempt per week, newest week first. */
export function summariseWeeks(attempts: readonly Attempt[]): WeekSummary[] {
  const byWeek = new Map<string, Attempt[]>();
  for (const a of attempts) {
    if (a.completedAt == null || a.score == null) continue;
    byWeek.set(a.weekKey, [...(byWeek.get(a.weekKey) ?? []), a]);
  }
  return [...byWeek.entries()]
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([weekKey, list]) => {
      const sorted = [...list].sort((a, b) => a.startedAt - b.startedAt);
      const best = sorted.reduce((m, a) => ((a.score ?? 0) > (m.score ?? 0) ? a : m));
      return { weekKey, best, latest: sorted[sorted.length - 1] };
    });
}
