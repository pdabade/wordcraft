import { decideToday, type DailyRow } from '@/src/domain/dailyWord';

const words = [
  { id: 'c', seq: 3 },
  { id: 'a', seq: 1 },
  { id: 'b', seq: 2 },
];
const row = (localDate: string, wordId: string, completedAt: number | null = 1): DailyRow => ({ localDate, wordId, completedAt });

describe('decideToday', () => {
  it('starts with the lowest seq', () => {
    expect(decideToday('2026-12-01', [], new Set(), words)).toEqual({ kind: 'new', wordId: 'a' });
  });

  it('keeps an existing row for today, completed or not', () => {
    expect(decideToday('2026-12-01', [row('2026-12-01', 'a', null)], new Set(), words)).toEqual({ kind: 'existing', wordId: 'a' });
  });

  it('gives the next word after a completed day', () => {
    expect(decideToday('2026-12-02', [row('2026-12-01', 'a')], new Set(['a']), words)).toEqual({ kind: 'new', wordId: 'b' });
  });

  it('skips nothing after missed days', () => {
    expect(decideToday('2026-12-09', [row('2026-12-01', 'a')], new Set(['a']), words)).toEqual({ kind: 'new', wordId: 'b' });
  });

  it('carries an unfinished lesson over to today', () => {
    const rows = [row('2026-11-30', 'a'), row('2026-12-01', 'b', null)];
    expect(decideToday('2026-12-04', rows, new Set(['a']), words)).toEqual({ kind: 'carryOver', wordId: 'b', from: '2026-12-01' });
  });

  it('reports bank complete', () => {
    expect(decideToday('2026-12-04', [], new Set(['a', 'b', 'c']), words)).toEqual({ kind: 'bankComplete' });
  });
});
