import { lastDays, levelCounts } from '@/src/domain/dashboard';

describe('dashboard', () => {
  it('counts levels', () => {
    expect(levelCounts([1, 1, 2, 4, 3, 1])).toEqual([3, 1, 1, 1]);
  });

  it('marks the last 14 days, oldest first, across a month end', () => {
    const days = lastDays('2026-12-03', ['2026-12-03', '2026-11-30', '2026-11-01']);
    expect(days).toHaveLength(14);
    expect(days[0].date).toBe('2026-11-20');
    expect(days[13]).toEqual({ date: '2026-12-03', done: true, isToday: true });
    expect(days.filter((d) => d.done).map((d) => d.date)).toEqual(['2026-11-30', '2026-12-03']);
  });
});
