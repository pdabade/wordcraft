import { allWords, contentVersion, getWord } from '@/src/content';

describe('content loader', () => {
  it('looks words up by id', () => {
    const first = allWords()[0];
    expect(getWord(first.id)).toBe(first);
    expect(getWord('nope')).toBeUndefined();
    expect(Number.isInteger(contentVersion) && contentVersion >= 1).toBe(true);
  });

  it('numbers words 1..n with no gaps, in seq order', () => {
    expect(allWords().map((w) => w.seq)).toEqual(Array.from({ length: allWords().length }, (_, i) => i + 1));
  });
});
