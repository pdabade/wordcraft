import { allWords, contentVersion, getBySeq, getWord } from '@/src/content';

describe('content loader', () => {
  it('looks words up by id and seq', () => {
    expect(getWord('laconic')?.seq).toBe(1);
    expect(getBySeq(2)?.id).toBe('equivocate');
    expect(getWord('nope')).toBeUndefined();
    expect(allWords()).toHaveLength(2);
    expect(contentVersion).toBe(1);
  });
});
