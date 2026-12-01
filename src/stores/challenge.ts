import { create } from 'zustand';
import { getWord } from '@/src/content';
import { countAttempts, finishAttempt, startAttempt } from '@/src/db/repos/challenge';
import { listProgress, recentForgotIds } from '@/src/db/repos/progress';
import { buildPool, planQuestions, scoreAnswers, type Answer, type Result } from '@/src/domain/challenge';
import { addDays, isoWeekKey, type LocalDate } from '@/src/domain/dates';
import { buildQuestion, type ChoiceQuestion } from '@/src/domain/questions';
import { rescheduleAll } from '@/src/services/notifications';

interface ChallengeState {
  today: LocalDate;
  attemptId: number | null;
  questions: ChoiceQuestion[];
  index: number;
  chosen: number | null;
  answers: Answer[];
  result: Result | null;
  start: (today: LocalDate) => void;
  choose: (i: number) => void;
  next: () => void;
  reset: () => void;
}

const empty = { attemptId: null, questions: [], index: 0, chosen: null, answers: [], result: null };

export const useChallenge = create<ChallengeState>((set, get) => ({
  today: '',
  ...empty,

  start: (today) => {
    const progress = listProgress();
    const introduced = progress.flatMap((p) => getWord(p.wordId) ?? []);
    const weekKey = isoWeekKey(today);
    // A fresh seed per retake so the order and exercises change.
    const seed = `${weekKey}:${countAttempts(weekKey) + 1}`;
    const pool = buildPool(today, progress, recentForgotIds()).filter((id) => getWord(id));
    const questions = planQuestions(pool, seed).flatMap((q, i) => {
      const w = getWord(q.wordId);
      return w ? [buildQuestion(q.exercise, w, introduced, `${seed}:${i}`) as ChoiceQuestion] : [];
    });
    const attemptId = questions.length ? startAttempt(weekKey, questions.length, Date.now()) : null;
    set({ ...empty, today, questions, attemptId });
  },

  choose: (i) => {
    const { questions, index, chosen, answers } = get();
    if (chosen != null) return;
    const q = questions[index];
    set({ chosen: i, answers: [...answers, { wordId: q.wordId, exercise: q.kind, correct: q.options[i].correct }] });
  },

  next: () => {
    const { index, questions, answers, attemptId, today } = get();
    if (index + 1 < questions.length) {
      set({ index: index + 1, chosen: null });
      return;
    }
    const result = scoreAnswers(answers);
    if (attemptId != null) finishAttempt(attemptId, answers, result.score, result.missed, addDays(today, 1), Date.now());
    void rescheduleAll();
    set({ result });
  },

  reset: () => set({ ...empty, today: '' }),
}));
