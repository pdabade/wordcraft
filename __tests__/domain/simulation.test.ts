import { addDays } from '@/src/domain/dates';
import { exercisesFor } from '@/src/domain/questions';
import { applyReview, Level, type Progress, type Rating } from '@/src/domain/srs';

/** Runs daily reviews from day 1 (lesson on day 0); `answer` decides each review. */
function simulate(days: number, answer: (day: number) => { correct: boolean; rating: Rating }): { p: Progress; log: string[] } {
  const start = '2026-12-01';
  let p: Progress = { level: Level.Introduced, step: 0, dueOn: addDays(start, 1), masteredOn: null, reviewCount: 0, lapseCount: 0 };
  let hasCheckedSentence = false;
  const log: string[] = [];
  for (let day = 1; day <= days; day++) {
    const today = addDays(start, day);
    if (p.dueOn > today) continue;
    const exercises = exercisesFor(p);
    const exercise = exercises[exercises.length - 1];
    const a = answer(day);
    if (exercise === 'sentence' && a.correct) hasCheckedSentence = true;
    p = applyReview(p, { exercise, hasCheckedSentence, ...a }, today);
    log.push(`d${day} ${exercise} L${p.level} s${p.step}`);
  }
  return { p, log };
}

describe('90-day simulation', () => {
  it('reaches Mastered when every answer is right', () => {
    const { p, log } = simulate(90, () => ({ correct: true, rating: 'easy' }));
    expect(p.level).toBe(Level.Mastered);
    expect(log).toEqual(['d1 recall L2 s1', 'd4 cloze L2 s2', 'd11 context L3 s3', 'd25 cloze L3 s4', 'd55 sentence L4 s5']);
  });

  it('still reaches Mastered within 90 days after one early Forgot', () => {
    const { p, log } = simulate(90, (day) => (day === 4 ? { correct: false, rating: 'forgot' } : { correct: true, rating: 'easy' }));
    expect(log[1]).toBe('d4 cloze L1 s0');
    expect(p.level).toBe(Level.Mastered);
  });

  it('only Hard answers stay on the first step and never pass Familiar', () => {
    const { p } = simulate(90, () => ({ correct: true, rating: 'hard' }));
    expect(p).toMatchObject({ level: Level.Familiar, step: 0 });
  });
});

describe('120-day scripted simulation (testing.md)', () => {
  it('ends at the expected level, step and lapse count', () => {
    // Forgot on day 4 (the second review), right and Easy otherwise.
    const { p, log } = simulate(120, (day) => (day === 4 ? { correct: false, rating: 'forgot' } : { correct: true, rating: 'easy' }));
    expect(log).toEqual([
      'd1 recall L2 s1',
      'd4 cloze L1 s0',
      'd5 recall L2 s1',
      'd8 cloze L2 s2',
      'd15 context L3 s3',
      'd29 cloze L3 s4',
      'd59 sentence L4 s5',
      'd119 cloze L4 s6',
    ]);
    expect(p).toMatchObject({ level: Level.Mastered, step: 6, lapseCount: 1, reviewCount: 8 });
  });
});
