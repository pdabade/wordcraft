import { buildQueue } from '@/src/domain/queue';

describe('buildQueue', () => {
  it('keeps due words, most overdue first, then lowest level, capped at 12', () => {
    const rows = [
      { wordId: 'future', dueOn: '2026-12-02', level: 1 },
      { wordId: 'b', dueOn: '2026-11-28', level: 3 },
      { wordId: 'a', dueOn: '2026-11-28', level: 2 },
      { wordId: 'old', dueOn: '2026-11-01', level: 4 },
      { wordId: 'today', dueOn: '2026-12-01', level: 1 },
    ];
    expect(buildQueue(rows, '2026-12-01').map((r) => r.wordId)).toEqual(['old', 'a', 'b', 'today']);
    const many = Array.from({ length: 20 }, (_, i) => ({ wordId: `w${i}`, dueOn: '2026-12-01', level: 1 }));
    expect(buildQueue(many, '2026-12-01')).toHaveLength(12);
  });
});
