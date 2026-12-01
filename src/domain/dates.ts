/** Local calendar date, `YYYY-MM-DD`. */
export type LocalDate = string;

const pad = (n: number): string => String(n).padStart(2, '0');

/** Uses local fields, never toISOString(): in IST that returns yesterday before 5:30 am. */
export function toLocalDate(d: Date): LocalDate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parse(key: LocalDate): [number, number, number] {
  const [y, m, d] = key.split('-').map(Number);
  return [y, m, d];
}

/** Calendar arithmetic in UTC so local DST shifts can never move the date. */
export function addDays(key: LocalDate, days: number): LocalDate {
  const [y, m, d] = parse(key);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

export function daysBetween(from: LocalDate, to: LocalDate): number {
  const [y1, m1, d1] = parse(from);
  const [y2, m2, d2] = parse(to);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000);
}

export function todayKey(now: Date, offsetDays = 0): LocalDate {
  return addDays(toLocalDate(now), offsetDays);
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function weekday(key: LocalDate): string {
  const [y, m, d] = parse(key);
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

/** "Tuesday, 1 December" */
export function longDate(key: LocalDate): string {
  const [, m, d] = parse(key);
  return `${weekday(key)}, ${d} ${MONTHS[m - 1]}`;
}

/** "9 Dec" */
export function shortDate(key: LocalDate): string {
  const [, m, d] = parse(key);
  return `${d} ${MONTHS[m - 1].slice(0, 3)}`;
}

/** ISO 8601 week, e.g. "2026-W49". The week belongs to the year of its Thursday. */
export function isoWeekKey(key: LocalDate): string {
  const [y, m, d] = parse(key);
  const t = new Date(Date.UTC(y, m - 1, d));
  t.setUTCDate(t.getUTCDate() - ((t.getUTCDay() + 6) % 7) + 3);
  const year = t.getUTCFullYear();
  const week = 1 + Math.floor((t.getTime() - Date.UTC(year, 0, 1)) / 86_400_000 / 7);
  return `${year}-W${pad(week)}`;
}

/** "Week 49" */
export function weekLabel(weekKey: string): string {
  return `Week ${Number(weekKey.split('-W')[1])}`;
}
