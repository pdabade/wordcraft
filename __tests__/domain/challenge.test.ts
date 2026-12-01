import { buildPool, hasChallengePool, planQuestions, scoreAnswers, summariseWeeks, type Attempt } from '@/src/domain/challenge';

const T = '2026-12-07';

describe('buildPool', () => {
  const progress = [
    { wordId: 'old', introducedOn: '2026-11-30' },
    { wordId: 'd1', introducedOn: '2026-12-01' },
    { wordId: 'd7', introducedOn: '2026-12-07' },
    { wordId: 'd5', introducedOn: '2026-12-05' },
  ];

  it('takes the last 7 days, newest first, after up to 3 weak words', () => {
    expect(buildPool(T, progress, ['w1', 'd5', 'w2', 'w3', 'w4'])).toEqual(['w1', 'w2', 'w3', 'd7', 'd5', 'd1']);
  });

  it('leaves out words older than 7 days unless weak', () => {
    expect(buildPool(T, progress, [])).not.toContain('old');
    expect(buildPool(T, progress, ['old'])[0]).toBe('old');
  });
});

describe('planQuestions', () => {
  const count = (p: { exercise: string }[], e: string): number => p.filter((q) => q.exercise === e).length;

  it('clamps to 5-10 and mixes about 40/30/30', () => {
    const ten = planQuestions(Array.from({ length: 14 }, (_, i) => `w${i}`), 's');
    expect(ten).toHaveLength(10);
    expect([count(ten, 'recall'), count(ten, 'context'), count(ten, 'cloze')]).toEqual([4, 3, 3]);
    expect(new Set(ten.map((q) => q.wordId)).size).toBe(10);
    expect(ten.map((q) => q.wordId)).not.toContain('w12');
  });

  it('gives a small pool a second question of a different type', () => {
    const p = planQuestions(['a', 'b'], 's');
    expect(p).toHaveLength(5);
    for (const id of ['a', 'b']) {
      const types = p.filter((q) => q.wordId === id).map((q) => q.exercise);
      expect(new Set(types).size).toBe(types.length);
    }
  });

  it('is stable per seed and differs between retakes', () => {
    const pool = ['a', 'b', 'c', 'd', 'e', 'f'];
    expect(planQuestions(pool, '2026-W50:1')).toEqual(planQuestions(pool, '2026-W50:1'));
    const variants = new Set(['1', '2', '3', '4'].map((n) => JSON.stringify(planQuestions(pool, `2026-W50:${n}`))));
    expect(variants.size).toBeGreaterThan(1);
  });

  it('returns nothing for an empty pool', () => {
    expect(planQuestions([], 's')).toEqual([]);
  });
});

describe('scoring', () => {
  it('counts right answers and lists each missed word once', () => {
    expect(
      scoreAnswers([
        { wordId: 'a', exercise: 'recall', correct: true },
        { wordId: 'b', exercise: 'recall', correct: false },
        { wordId: 'a', exercise: 'cloze', correct: false },
        { wordId: 'b', exercise: 'context', correct: false },
        { wordId: 'c', exercise: 'cloze', correct: true },
      ]),
    ).toEqual({ score: 2, total: 5, missed: ['b', 'a'] });
  });

  it('summarises best and latest per week, ignoring unfinished attempts', () => {
    const a = (id: number, weekKey: string, startedAt: number, score: number | null): Attempt => ({
      id,
      weekKey,
      startedAt,
      completedAt: score == null ? null : startedAt + 1,
      score,
      total: 10,
    });
    const weeks = summariseWeeks([a(1, '2026-W49', 1, 6), a(2, '2026-W49', 2, 8), a(3, '2026-W49', 3, 7), a(4, '2026-W49', 4, null), a(5, '2026-W50', 5, 5)]);
    expect(weeks.map((w) => [w.weekKey, w.best.score, w.latest.score])).toEqual([
      ['2026-W50', 5, 5],
      ['2026-W49', 8, 7],
    ]);
  });
});

describe('hasChallengePool', () => {
  it('is false when every word is older than 7 days and nothing was forgotten', () => {
    expect(hasChallengePool(T, [{ wordId: 'a', introducedOn: '2026-11-30' }], [])).toBe(false);
  });
  it('is true with one Forgot word', () => {
    expect(hasChallengePool(T, [{ wordId: 'a', introducedOn: '2026-11-30' }], ['a'])).toBe(true);
  });
  it('includes today - 6 and excludes today - 7', () => {
    expect(hasChallengePool(T, [{ wordId: 'a', introducedOn: '2026-12-01' }], [])).toBe(true);
    expect(hasChallengePool(T, [{ wordId: 'a', introducedOn: '2026-11-30' }], [])).toBe(false);
  });
});
