import { runwayWarning, wordsLeft } from '@/src/domain/runway';

describe('runway', () => {
  it('counts unseen words, never below zero', () => {
    expect(wordsLeft(60, 12)).toBe(48);
    expect(wordsLeft(30, 31)).toBe(0);
  });

  it('warns only below 30', () => {
    expect(runwayWarning(60, 30)).toBeNull();
    expect(runwayWarning(60, 31)).toBe('29 words left in the bank');
    expect(runwayWarning(30, 29)).toBe('1 word left in the bank');
  });
});
