import { computeStreak } from '@/src/domain/streak';

describe('computeStreak', () => {
  it('is zero with no history', () => {
    expect(computeStreak('2026-12-01', [])).toEqual({ current: 0, longest: 0 });
  });

  it('counts today when done', () => {
    expect(computeStreak('2026-12-01', ['2026-11-30', '2026-12-01'])).toEqual({ current: 2, longest: 2 });
  });

  it('counts from yesterday while today is open', () => {
    expect(computeStreak('2026-12-01', ['2026-11-29', '2026-11-30'])).toEqual({ current: 2, longest: 2 });
  });

  it('breaks on a missed day but keeps the longest', () => {
    const done = ['2026-11-20', '2026-11-21', '2026-11-22', '2026-11-28', '2026-11-29'];
    expect(computeStreak('2026-12-01', done)).toEqual({ current: 0, longest: 3 });
  });

  it('runs across a year boundary', () => {
    expect(computeStreak('2027-01-01', ['2026-12-30', '2026-12-31', '2027-01-01'])).toEqual({ current: 3, longest: 3 });
  });
});
