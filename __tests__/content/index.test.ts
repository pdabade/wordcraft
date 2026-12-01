import { allWords, contentVersion, getBySeq, getWord } from '@/src/content';

describe('content loader', () => {
  it('looks words up by id and seq', () => {
    expect(getWord('laconic')?.seq).toBe(1);
    expect(getBySeq(1)?.id).toBe('laconic');
    expect(getWord('nope')).toBeUndefined();
    expect(contentVersion).toBe(1);
  });

  it('holds the first 30 words in seq order 1..30', () => {
    expect(allWords().map((w) => w.seq)).toEqual(Array.from({ length: 30 }, (_, i) => i + 1));
  });
});
