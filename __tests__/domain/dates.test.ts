import { addDays, daysBetween, isoWeekKey, longDate, shortDate, toLocalDate, todayKey, weekLabel } from '@/src/domain/dates';

// Jest runs with TZ=Asia/Kolkata (see package.json).
describe('dates', () => {
  it('runs in IST', () => {
    expect(new Date('2026-12-01T00:00:00Z').getTimezoneOffset()).toBe(-330);
  });

  it('uses the local date just after midnight IST, where toISOString is a day behind', () => {
    const d = new Date('2026-12-01T19:00:00Z'); // 00:30 IST on 2 Dec
    expect(d.toISOString().slice(0, 10)).toBe('2026-12-01');
    expect(toLocalDate(d)).toBe('2026-12-02');
    expect(toLocalDate(new Date('2026-12-01T18:29:59Z'))).toBe('2026-12-01'); // 23:59:59 IST
  });

  it('adds days across month, year and leap boundaries', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09'); // US DST day; arithmetic is UTC-based
  });

  it('counts days between dates', () => {
    expect(daysBetween('2026-12-30', '2027-01-02')).toBe(3);
    expect(daysBetween('2026-12-02', '2026-12-01')).toBe(-1);
  });

  it('applies the dev offset', () => {
    expect(todayKey(new Date('2026-12-01T19:00:00Z'), 1)).toBe('2026-12-03');
  });

  it('formats labels', () => {
    expect(longDate('2026-12-01')).toBe('Tuesday, 1 December');
    expect(shortDate('2026-12-09')).toBe('9 Dec');
  });
});

describe('isoWeekKey', () => {
  it('follows ISO 8601 at year edges', () => {
    expect(isoWeekKey('2026-12-01')).toBe('2026-W49');
    expect(isoWeekKey('2026-12-31')).toBe('2026-W53');
    expect(isoWeekKey('2027-01-03')).toBe('2026-W53');
    expect(isoWeekKey('2027-01-04')).toBe('2027-W01');
    expect(isoWeekKey('2024-12-30')).toBe('2025-W01');
    expect(isoWeekKey('2021-01-03')).toBe('2020-W53');
    expect(weekLabel('2026-W09')).toBe('Week 9');
  });
});
