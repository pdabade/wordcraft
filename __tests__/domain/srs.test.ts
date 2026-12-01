import { allowedRatings, applyReview, Level, type Progress, type ReviewInput } from '@/src/domain/srs';

const T = '2026-12-01';
const p = (over: Partial<Progress> = {}): Progress => ({
  level: Level.Introduced,
  step: 0,
  dueOn: T,
  masteredOn: null,
  reviewCount: 0,
  lapseCount: 0,
  ...over,
});
const r = (over: Partial<ReviewInput> = {}): ReviewInput => ({
  exercise: 'recall',
  correct: true,
  rating: 'easy',
  hasCheckedSentence: false,
  ...over,
});

describe('allowedRatings', () => {
  it('follows the doc: right = Easy/Hard, wrong = Forgot, sentence = all', () => {
    expect(allowedRatings('recall', true)).toEqual(['hard', 'easy']);
    expect(allowedRatings('cloze', false)).toEqual(['forgot']);
    expect(allowedRatings('sentence', false)).toEqual(['forgot', 'hard', 'easy']);
  });
});

describe('applyReview: steps and due dates', () => {
  it('Easy moves one step and schedules LADDER[step]', () => {
    expect(applyReview(p({ level: 2, step: 1 }), r({ exercise: 'context' }), T)).toMatchObject({ step: 2, dueOn: '2026-12-08' });
  });

  it('Hard keeps the step', () => {
    expect(applyReview(p({ level: 2, step: 1 }), r({ exercise: 'context', rating: 'hard' }), T)).toMatchObject({ step: 1, dueOn: '2026-12-04' });
  });

  it('Forgot drops two steps (min 0), one level, due tomorrow, counts a lapse', () => {
    expect(applyReview(p({ level: 3, step: 3, lapseCount: 1 }), r({ exercise: 'cloze', rating: 'forgot', correct: false }), T)).toMatchObject({
      level: 2,
      step: 1,
      dueOn: '2026-12-02',
      lapseCount: 2,
    });
    expect(applyReview(p({ step: 1 }), r({ rating: 'forgot', correct: false }), T)).toMatchObject({ level: 1, step: 0 });
  });

  it('treats a wrong objective answer as Forgot whatever the rating', () => {
    expect(applyReview(p({ level: 2, step: 2 }), r({ exercise: 'cloze', correct: false, rating: 'easy' }), T)).toMatchObject({ level: 1, step: 0 });
  });

  it('caps non-mastered words at the 30-day step', () => {
    expect(applyReview(p({ level: 3, step: 4 }), r({ exercise: 'cloze' }), T)).toMatchObject({ level: 3, step: 4, dueOn: '2026-12-31' });
  });

  it('lets mastered words reach 60 and 120 days, but no further', () => {
    expect(applyReview(p({ level: 4, step: 5 }), r({ exercise: 'context' }), T)).toMatchObject({ step: 6, dueOn: '2027-03-31' });
    expect(applyReview(p({ level: 4, step: 6 }), r({ exercise: 'context' }), T)).toMatchObject({ step: 6 });
  });

  it('counts every review', () => {
    expect(applyReview(p(), r(), T).reviewCount).toBe(1);
    expect(applyReview(p(), r({ rating: 'forgot', correct: false }), T).reviewCount).toBe(1);
  });
});

describe('applyReview: levels', () => {
  it('Introduced → Familiar on a correct recall, Easy or Hard', () => {
    expect(applyReview(p(), r(), T).level).toBe(2);
    expect(applyReview(p(), r({ rating: 'hard' }), T).level).toBe(2);
  });

  it('Familiar → Remembered needs context/blank at step 2 or later', () => {
    expect(applyReview(p({ level: 2, step: 1 }), r({ exercise: 'cloze' }), T).level).toBe(2);
    expect(applyReview(p({ level: 2, step: 2 }), r({ exercise: 'cloze', rating: 'hard' }), T).level).toBe(3);
    expect(applyReview(p({ level: 2, step: 2 }), r({ exercise: 'recall' }), T).level).toBe(2);
  });

  it('Remembered → Mastered needs step 4 and a checked sentence', () => {
    expect(applyReview(p({ level: 3, step: 3 }), r({ exercise: 'sentence', hasCheckedSentence: true }), T).level).toBe(3);
    expect(applyReview(p({ level: 3, step: 4 }), r({ exercise: 'cloze', hasCheckedSentence: false }), T).level).toBe(3);
    expect(applyReview(p({ level: 3, step: 4 }), r({ exercise: 'sentence', hasCheckedSentence: true }), T)).toMatchObject({
      level: 4,
      step: 5,
      masteredOn: T,
      dueOn: '2027-01-30',
    });
  });

  it('a sentence with unticked boxes is self-rated and does not raise the level', () => {
    expect(applyReview(p({ level: 3, step: 4 }), r({ exercise: 'sentence', correct: false, rating: 'hard' }), T)).toMatchObject({
      level: 3,
      step: 4,
      lapseCount: 0,
    });
  });

  it('a forgotten Mastered word returns to Remembered at step 2', () => {
    expect(applyReview(p({ level: 4, step: 6, masteredOn: '2026-01-01' }), r({ correct: false, rating: 'forgot' }), T)).toMatchObject({
      level: 3,
      step: 2,
      masteredOn: null,
      dueOn: '2026-12-02',
    });
  });

  it('never drops below Introduced', () => {
    expect(applyReview(p(), r({ correct: false, rating: 'forgot' }), T).level).toBe(1);
  });
});
