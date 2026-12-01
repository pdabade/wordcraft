import { DEFAULT_REMINDERS, formatTime, planReminders, shiftTime, type ReminderSettings, type ReminderState } from '@/src/domain/reminders';

const T = '2026-12-28';
const on: ReminderSettings = { daily: { ...DEFAULT_REMINDERS.daily, enabled: true }, revision: { ...DEFAULT_REMINDERS.revision, enabled: true } };
const st = (over: Partial<ReminderState> = {}): ReminderState => ({
  nowMinutes: 7 * 60,
  lessonDoneToday: false,
  todayHasWord: true,
  newWordsLeft: 20,
  dueDates: [],
  ...over,
});
const ids = (s: ReminderSettings, state: ReminderState): string[] => planReminders(T, s, state).map((r) => r.id);

describe('planReminders', () => {
  it('plans nothing when both are off', () => {
    expect(planReminders(T, DEFAULT_REMINDERS, st({ dueDates: [T] }))).toEqual([]);
  });

  it('plans 7 daily reminders across the month and year end', () => {
    const r = planReminders(T, { ...on, revision: { ...on.revision, enabled: false } }, st());
    expect(r.map((x) => x.date)).toEqual(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
    expect(r[0]).toMatchObject({ hour: 8, minute: 0, title: 'WordCraft', body: "Today's word is ready.", url: '/' });
  });

  it('skips today when the lesson is done or the time has passed', () => {
    expect(ids(on, st({ lessonDoneToday: true }))).not.toContain(`daily-${T}`);
    expect(ids(on, st({ nowMinutes: 8 * 60 }))).not.toContain(`daily-${T}`);
    expect(ids(on, st({ nowMinutes: 8 * 60 - 1 }))).toContain(`daily-${T}`);
  });

  it('stops daily reminders when the bank runs out', () => {
    const daily = (state: ReminderState): number => planReminders(T, on, state).filter((r) => r.kind === 'daily').length;
    expect(daily(st({ newWordsLeft: 2, todayHasWord: true }))).toBe(3);
    expect(daily(st({ newWordsLeft: 2, todayHasWord: false }))).toBe(2);
    expect(daily(st({ newWordsLeft: 0, todayHasWord: false }))).toBe(0);
  });

  it('counts revision words due by each day and skips empty days', () => {
    const r = planReminders(T, { ...on, daily: { ...on.daily, enabled: false } }, st({ dueDates: ['2026-12-01', '2026-12-30', '2026-12-30'] }));
    expect(r.map((x) => [x.date, x.body])).toEqual([
      ['2026-12-28', '1 word due for revision.'],
      ['2026-12-29', '1 word due for revision.'],
      ['2026-12-30', '3 words due for revision.'],
      ['2026-12-31', '3 words due for revision.'],
      ['2027-01-01', '3 words due for revision.'],
      ['2027-01-02', '3 words due for revision.'],
      ['2027-01-03', '3 words due for revision.'],
    ]);
    expect(r[0].url).toBe('/review/session');
    expect(ids(on, st({ dueDates: ['2026-12-31'] })).filter((i) => i.startsWith('revision'))[0]).toBe('revision-2026-12-31');
  });

  it("skips today's revision once the queue is clear or the time has passed", () => {
    expect(ids(on, st({ dueDates: ['2026-12-29'] }))).not.toContain(`revision-${T}`);
    expect(ids(on, st({ dueDates: [T], nowMinutes: 20 * 60 }))).not.toContain(`revision-${T}`);
  });

  it('never exceeds 14', () => {
    expect(planReminders(T, on, st({ nowMinutes: 0, dueDates: [T] }))).toHaveLength(14);
  });
});

describe('times', () => {
  it('shifts and wraps around midnight', () => {
    expect(shiftTime({ enabled: true, hour: 23, minute: 55 }, 5)).toMatchObject({ hour: 0, minute: 0 });
    expect(shiftTime({ enabled: true, hour: 0, minute: 0 }, -60)).toMatchObject({ hour: 23, minute: 0 });
    expect(formatTime({ hour: 8, minute: 5 })).toBe('08:05');
  });
});
