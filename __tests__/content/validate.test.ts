import file from '@/src/content/words.json';
import type { ContentFile, WordEntry } from '@/src/content/types';
import { contentWarnings, validateContent } from '@/src/content/validate';

const base = (file as ContentFile).words.find((w) => w.id === 'laconic')!;
const entry = (over: Partial<WordEntry> = {}, ex: Partial<WordEntry['exercises']> = {}): WordEntry => ({
  ...structuredClone(base),
  seq: 1,
  ...over,
  exercises: { ...structuredClone(base.exercises), ...ex },
});
const check = (...words: WordEntry[]): string[] => validateContent({ version: 1, words });

describe('validateContent', () => {
  it('accepts the bundled words.json', () => {
    expect(validateContent(file as ContentFile)).toEqual([]);
  });

  it('rejects duplicate id and seq', () => {
    const errs = check(entry(), entry());
    expect(errs.join()).toMatch(/duplicate id/);
    expect(errs.join()).toMatch(/duplicate seq/);
  });

  it('rejects a missing or empty field', () => {
    expect(check(entry({ mnemonic: ' ' })).join()).toMatch(/mnemonic is missing/);
    expect(check(entry({ synonyms: [] })).join()).toMatch(/synonyms must be/);
  });

  it('enforces story length 60-120 words', () => {
    expect(check(entry({ story: 'Too short.' })).join()).toMatch(/story has 2 words/);
    expect(check(entry({ story: 'word '.repeat(121) })).join()).toMatch(/story has 121 words/);
  });

  it('enforces counts', () => {
    expect(check(entry({ examples: ['a'] })).join()).toMatch(/2-3 examples/);
    expect(check(entry({ examples: ['a', 'b', 'c', 'd'] })).join()).toMatch(/2-3 examples/);
    expect(check(entry({}, { meaningDistractors: ['a', 'b'] })).join()).toMatch(/3 meaningDistractors/);
    expect(check(entry({}, { contextCorrect: ['a'] })).join()).toMatch(/2\+ contextCorrect/);
    expect(check(entry({}, { contextIncorrect: [{ sentence: 'a', why: '' }, { sentence: 'b', why: 'c' }] })).join()).toMatch(
      /2\+ contextIncorrect/,
    );
  });

  it('checks cloze gaps and answers', () => {
    expect(check(entry({}, { clozes: [{ sentence: 'no gap', answer: 'laconic' }] })).join()).toMatch(/exactly one ___/);
    expect(check(entry({}, { clozes: [{ sentence: '___ and ___', answer: 'laconic' }] })).join()).toMatch(/exactly one ___/);
    expect(check(entry({}, { clozes: [{ sentence: 'a ___', answer: 'terse' }] })).join()).toMatch(/not in forms/);
  });

  it('rejects the same difficulty three times in a row, by seq', () => {
    const w = (id: string, seq: number, difficulty: WordEntry['difficulty']): WordEntry => entry({ id, seq, difficulty });
    expect(check(w('a', 1, 'advanced'), w('b', 2, 'advanced'), w('c', 3, 'intermediate'))).toEqual([]);
    expect(check(w('c', 3, 'advanced'), w('a', 1, 'advanced'), w('b', 2, 'advanced')).join()).toMatch(/three times in a row/);
  });

  it('requires a lowercase slug id', () => {
    expect(check(entry({ id: 'Laconic' })).join()).toMatch(/lowercase slug/);
    expect(check(entry({ id: 'two words' })).join()).toMatch(/lowercase slug/);
  });

  it('requires seq to run 1..n with no gaps', () => {
    expect(check(entry({ seq: 2 })).join()).toMatch(/no gaps/);
  });

  it('requires each example to use the word or a form, as a whole word', () => {
    expect(check(entry({ examples: ['She replied laconically.', 'A short reply.'] })).join()).toMatch(/example 2 does not use/);
    expect(check(entry({ examples: ['LACONIC, he was.', 'He spoke laconically.'] }))).toEqual([]);
    expect(check(entry({ forms: ['laconic'], examples: ['laconicism', 'laconic'] }, { clozes: [{ sentence: 'a ___', answer: 'laconic' }] })).join()).toMatch(/example 1/);
  });
});

describe('M8 checks', () => {
  it('rejects the word in its own synonyms or antonyms', () => {
    expect(check(entry({ synonyms: ['terse', 'Laconic'] })).join()).toMatch(/synonyms must not include the word itself/);
    expect(check(entry({ antonyms: ['laconically'] })).join()).toMatch(/antonyms must not include/);
  });

  it("warns when a word appears in another entry's forms", () => {
    const other = entry({ id: 'terse', seq: 2, word: 'terse', forms: ['terse', 'laconic'], synonyms: ['brief'] });
    expect(contentWarnings({ version: 1, words: [entry(), other] })).toEqual(['terse: forms include "laconic", which is its own entry (laconic)']);
  });
});
