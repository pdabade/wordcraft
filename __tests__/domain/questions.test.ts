import { allWords, getWord } from '@/src/content';
import type { WordEntry } from '@/src/content/types';
import { buildCloze, buildContext, buildRecall, exercisesFor, matchForm } from '@/src/domain/questions';

const w = getWord('laconic') as WordEntry;
const seed = 'laconic:2026-12-01';
const correctCount = (opts: { correct: boolean }[]): number => opts.filter((o) => o.correct).length;

describe('exercisesFor', () => {
  it('follows the level table', () => {
    expect(exercisesFor({ level: 1, step: 0, reviewCount: 0 })).toEqual(['recall']);
    expect(exercisesFor({ level: 2, step: 1, reviewCount: 1 })).toEqual(['cloze']);
    expect(exercisesFor({ level: 2, step: 1, reviewCount: 2 })).toEqual(['context']);
    expect(exercisesFor({ level: 3, step: 3, reviewCount: 3 })).toEqual(['cloze']);
    expect(exercisesFor({ level: 3, step: 4, reviewCount: 4 })).toEqual(['sentence']);
    expect(exercisesFor({ level: 4, step: 5, reviewCount: 5 })).toEqual(['recall', 'cloze']);
  });
});

describe('question builders', () => {
  it('recall: definition plus 3 distractors, one correct, stable order', () => {
    const q = buildRecall(w, seed);
    expect(q.options).toHaveLength(4);
    expect(correctCount(q.options)).toBe(1);
    expect(q.options.find((o) => o.correct)?.text).toBe(w.definition);
    expect(buildRecall(w, seed)).toEqual(q);
  });

  it('context: one right sentence and two wrong ones with their why', () => {
    const q = buildContext(w, seed);
    expect(q.options).toHaveLength(3);
    expect(correctCount(q.options)).toBe(1);
    expect(q.options.filter((o) => !o.correct).every((o) => o.why)).toBe(true);
  });

  it('cloze: falls back to synonyms/antonyms with few words introduced', () => {
    const q = buildCloze(w, [w], seed);
    expect(q.options).toHaveLength(4);
    expect(correctCount(q.options)).toBe(1);
    const pool = [...w.synonyms, ...w.antonyms];
    expect(q.options.filter((o) => !o.correct).every((o) => pool.includes(o.text))).toBe(true);
  });

  it('cloze: uses introduced words of the same part of speech, with no duplicates', () => {
    const q = buildCloze(w, allWords(), seed);
    const texts = q.options.map((o) => o.text.toLowerCase());
    expect(new Set(texts).size).toBe(4);
    expect(correctCount(q.options)).toBe(1);
  });
});

describe('matchForm', () => {
  const other = { word: 'terse', forms: ['terse', 'tersely', 'terseness'] } as WordEntry;
  it('matches the answer inflection', () => {
    expect(matchForm('laconic', 'laconic', other)).toBe('terse');
    expect(matchForm('laconically', 'laconic', other)).toBe('tersely');
    expect(matchForm('laconicism', 'laconic', { ...other, forms: ['terse'] })).toBe('terse');
  });
});
