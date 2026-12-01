import { dueLabel, levelName } from '@/src/domain/levels';

describe('levels', () => {
  it('names levels', () => {
    expect(levelName(1)).toBe('Introduced');
    expect(levelName(4)).toBe('Mastered');
  });

  it('labels due dates', () => {
    expect(dueLabel('2026-12-01', '2026-11-30')).toBe('today');
    expect(dueLabel('2026-12-01', '2026-12-02')).toBe('tomorrow');
    expect(dueLabel('2026-12-01', '2026-12-03')).toBe('Thu');
    expect(dueLabel('2026-12-01', '2026-12-09')).toBe('9 Dec');
  });
});
