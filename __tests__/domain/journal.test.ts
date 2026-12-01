import { likePattern, matchesWord, nudgeWordId } from '@/src/domain/journal';

describe('journal domain', () => {
  const w = { word: 'laconic', definition: 'Using very few words' };

  it('matches words by name or definition, any case, partially', () => {
    expect(matchesWord(w, 'LACON')).toBe(true);
    expect(matchesWord(w, 'few')).toBe(true);
    expect(matchesWord(w, 'verbose')).toBe(false);
    expect(matchesWord(w, '  ')).toBe(true);
  });

  it('nudges the latest word without a sentence', () => {
    const p = [
      { wordId: 'a', introducedOn: '2026-11-29' },
      { wordId: 'c', introducedOn: '2026-12-01' },
      { wordId: 'b', introducedOn: '2026-11-30' },
    ];
    expect(nudgeWordId(p, new Set(['c']))).toBe('b');
    expect(nudgeWordId(p, new Set(['a', 'b', 'c']))).toBeNull();
  });

  it('escapes LIKE wildcards', () => {
    expect(likePattern(' 50%_off ')).toBe('%50\\%\\_off%');
  });
});
