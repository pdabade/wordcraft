import type { WordEntry } from '../content/types';
import { shuffle } from './rng';
import { Level, MASTERY_STEP, type Exercise, type Progress } from './srs';

export interface Option {
  text: string;
  correct: boolean;
  /** Shown after answering a context question. */
  why?: string;
}

export interface ChoiceQuestion {
  kind: 'recall' | 'context' | 'cloze';
  wordId: string;
  word: string;
  /** Cloze only: the sentence with ___. */
  sentence?: string;
  options: Option[];
  explanation: string;
}

export interface SentenceTask {
  kind: 'sentence';
  wordId: string;
  word: string;
  prompt: string;
  checklist: string[];
}

export type Question = ChoiceQuestion | SentenceTask;

const usageExercise = (p: Pick<Progress, 'reviewCount'>): Exercise => (p.reviewCount % 2 === 0 ? 'context' : 'cloze');

/** Exercises for one review, by level (srs.md). Mastered checks get two. */
export function exercisesFor(p: Pick<Progress, 'level' | 'step' | 'reviewCount'>): Exercise[] {
  switch (p.level) {
    case Level.Introduced:
      return ['recall'];
    case Level.Familiar:
      return [usageExercise(p)];
    case Level.Remembered:
      return [p.step >= MASTERY_STEP ? 'sentence' : 'cloze'];
    default:
      return ['recall', usageExercise(p)];
  }
}

export function buildRecall(w: WordEntry, seed: string): ChoiceQuestion {
  const options = [{ text: w.definition, correct: true }, ...w.exercises.meaningDistractors.map((text) => ({ text, correct: false }))];
  return {
    kind: 'recall',
    wordId: w.id,
    word: w.word,
    options: shuffle(options, seed),
    explanation: `${w.definition} ${w.simpleExplanation}`,
  };
}

export function buildContext(w: WordEntry, seed: string): ChoiceQuestion {
  const right = shuffle(w.exercises.contextCorrect, `${seed}:c`)[0];
  const wrong = shuffle(w.exercises.contextIncorrect, `${seed}:i`).slice(0, 2);
  const options = [{ text: right, correct: true }, ...wrong.map((c) => ({ text: c.sentence, correct: false, why: c.why }))];
  return { kind: 'context', wordId: w.id, word: w.word, options: shuffle(options, seed), explanation: w.definition };
}

const commonSuffix = (a: string, b: string): number => {
  let n = 0;
  while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n++;
  return n;
};

/** The other word's form that best matches the answer's inflection (e.g. -ly with -ly). */
export function matchForm(answer: string, base: string, other: WordEntry): string {
  if (answer === base) return other.word;
  const best = [...other.forms].sort((x, y) => commonSuffix(answer, y) - commonSuffix(answer, x))[0];
  return best && commonSuffix(answer, best) >= 2 ? best : other.word;
}

export function buildCloze(w: WordEntry, introduced: readonly WordEntry[], seed: string): ChoiceQuestion {
  const cloze = shuffle(w.exercises.clozes, `${seed}:z`)[0];
  const samePos = shuffle(
    introduced.filter((o) => o.id !== w.id && o.partOfSpeech === w.partOfSpeech),
    `${seed}:p`,
  ).map((o) => matchForm(cloze.answer, w.word, o));
  // Fewer than 3 same-POS words introduced yet: top up from the word's own synonyms and antonyms.
  const fallback = shuffle([...w.synonyms, ...w.antonyms], `${seed}:f`);
  const distractors = [...new Set([...samePos, ...fallback])].filter((t) => t.toLowerCase() !== cloze.answer.toLowerCase()).slice(0, 3);
  const options = [{ text: cloze.answer, correct: true }, ...distractors.map((text) => ({ text, correct: false }))];
  return {
    kind: 'cloze',
    wordId: w.id,
    word: w.word,
    sentence: cloze.sentence,
    options: shuffle(options, seed),
    explanation: cloze.sentence.replace('___', cloze.answer),
  };
}

export function buildQuestion(exercise: Exercise, w: WordEntry, introduced: readonly WordEntry[], seed: string): Question {
  switch (exercise) {
    case 'recall':
      return buildRecall(w, seed);
    case 'context':
      return buildContext(w, seed);
    case 'cloze':
      return buildCloze(w, introduced, seed);
    default:
      return { kind: 'sentence', wordId: w.id, word: w.word, prompt: w.usageChallenge, checklist: w.commonMistakes };
  }
}
