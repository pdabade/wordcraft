import { DEFAULT_REMINDERS, type ReminderSettings } from '@/src/domain/reminders';
import { getDb } from '../client';

export function getSetting<T>(key: string): T | null {
  const row = getDb().getFirstSync<{ value: string }>('SELECT value FROM setting WHERE key = ?', key);
  return row ? (JSON.parse(row.value) as T) : null;
}

export function setSetting(key: string, value: unknown): void {
  getDb().runSync(
    'INSERT INTO setting (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    key,
    JSON.stringify(value),
  );
}

const REMINDERS_KEY = 'reminders';

export function getReminderSettings(): ReminderSettings {
  const saved = getSetting<Partial<ReminderSettings>>(REMINDERS_KEY);
  return { ...DEFAULT_REMINDERS, ...saved };
}

export function setReminderSettings(s: ReminderSettings): void {
  setSetting(REMINDERS_KEY, s);
}
