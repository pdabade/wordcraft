import { addDays, type LocalDate } from './dates';

export interface ReminderTime {
  enabled: boolean;
  hour: number;
  minute: number;
}

export interface ReminderSettings {
  daily: ReminderTime;
  revision: ReminderTime;
}

export const DEFAULT_REMINDERS: ReminderSettings = {
  daily: { enabled: false, hour: 8, minute: 0 },
  revision: { enabled: false, hour: 19, minute: 0 },
};

export const PLAN_DAYS = 7;

export interface ReminderState {
  /** Real minutes since local midnight now; today's reminders at or before this are skipped. */
  nowMinutes: number;
  lessonDoneToday: boolean;
  /** Today already has a word assigned (done or not). */
  todayHasWord: boolean;
  /** Words with no progress and no daily row yet. */
  newWordsLeft: number;
  /** due_on of every learned word. */
  dueDates: readonly LocalDate[];
}

export interface PlannedReminder {
  id: string;
  kind: 'daily' | 'revision';
  date: LocalDate;
  hour: number;
  minute: number;
  title: string;
  body: string;
  /** Route opened when tapped. */
  url: string;
}

export const TITLE = 'WordCraft';

/** One-off reminders for the next 7 days, rebuilt by rescheduleAll(). */
export function planReminders(today: LocalDate, s: ReminderSettings, st: ReminderState): PlannedReminder[] {
  const out: PlannedReminder[] = [];
  const passed = (t: ReminderTime): boolean => t.hour * 60 + t.minute <= st.nowMinutes;

  for (let k = 0; k < PLAN_DAYS; k++) {
    const date = addDays(today, k);

    // Assumes a lesson a day from here: day k needs k more new words (k + 1 if today has none yet).
    const wordAvailable = st.newWordsLeft >= (st.todayHasWord ? k : k + 1);
    const dailySkipToday = k === 0 && (st.lessonDoneToday || passed(s.daily));
    if (s.daily.enabled && wordAvailable && !dailySkipToday) {
      out.push({ id: `daily-${date}`, kind: 'daily', date, ...hm(s.daily), title: TITLE, body: "Today's word is ready.", url: '/' });
    }

    // Counts words due by that day if nothing is reviewed in between.
    const due = st.dueDates.filter((d) => d <= date).length;
    if (s.revision.enabled && due > 0 && !(k === 0 && passed(s.revision))) {
      out.push({
        id: `revision-${date}`,
        kind: 'revision',
        date,
        ...hm(s.revision),
        title: TITLE,
        body: `${due} ${due === 1 ? 'word' : 'words'} due for revision.`,
        url: '/review/session',
      });
    }
  }
  return out;
}

const hm = (t: ReminderTime): { hour: number; minute: number } => ({ hour: t.hour, minute: t.minute });

/** Moves a time by `delta` minutes, wrapping around midnight. */
export function shiftTime(t: ReminderTime, delta: number): ReminderTime {
  const m = (((t.hour * 60 + t.minute + delta) % 1440) + 1440) % 1440;
  return { ...t, hour: Math.floor(m / 60), minute: m % 60 };
}

export function formatTime(t: Pick<ReminderTime, 'hour' | 'minute'>): string {
  return `${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}`;
}
