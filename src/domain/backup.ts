import { shortDate, toLocalDate } from './dates';
import { levelName } from './levels';

type Col = 'int' | 'int?' | 'text' | 'text?';

/** Every user table and its columns, in insert order (mirrors 001_init). Ids are kept on restore. */
export const TABLES = {
  word_progress: {
    word_id: 'text',
    level: 'int',
    step: 'int',
    due_on: 'text',
    introduced_on: 'text',
    mastered_on: 'text?',
    review_count: 'int',
    lapse_count: 'int',
    last_reviewed_at: 'int?',
  },
  review_log: {
    id: 'int',
    word_id: 'text',
    reviewed_at: 'int',
    local_date: 'text',
    exercise: 'text',
    correct: 'int?',
    rating: 'text',
    level_before: 'int',
    level_after: 'int',
    interval_days: 'int',
  },
  daily_lesson: { local_date: 'text', word_id: 'text', completed_at: 'int?' },
  journal_entry: { id: 'int', word_id: 'text', text: 'text', self_checked: 'int', source: 'text', created_at: 'int', updated_at: 'int' },
  challenge_attempt: { id: 'int', week_key: 'text', started_at: 'int', completed_at: 'int?', score: 'int?', total: 'int' },
  challenge_answer: { attempt_id: 'int', word_id: 'text', exercise: 'text', correct: 'int' },
  setting: { key: 'text', value: 'text' },
} as const satisfies Record<string, Record<string, Col>>;

export type TableName = keyof typeof TABLES;
export const TABLE_NAMES = Object.keys(TABLES) as TableName[];
export type Row = Record<string, string | number | null>;

export interface Backup {
  app: 'wordcraft';
  schemaVersion: number;
  contentVersion: number;
  exportedAt: number;
  tables: Record<TableName, Row[]>;
}

export type Validation = { ok: true; backup: Backup } | { ok: false; error: 'notBackup' | 'newer' };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

function cellOk(v: unknown, col: Col): boolean {
  if (v === null || v === undefined) return col.endsWith('?');
  return col.startsWith('int') ? Number.isInteger(v) : typeof v === 'string';
}

function parses(s: string): boolean {
  try {
    JSON.parse(s);
    return true;
  } catch {
    return false;
  }
}

/** Checks shape and every cell's type so a bad file can never reach the database. */
export function validateBackup(raw: unknown, currentSchema: number): Validation {
  if (!isObj(raw) || raw.app !== 'wordcraft' || !Number.isInteger(raw.schemaVersion) || !isObj(raw.tables)) {
    return { ok: false, error: 'notBackup' };
  }
  if ((raw.schemaVersion as number) > currentSchema) return { ok: false, error: 'newer' };
  if (!Number.isInteger(raw.contentVersion) || !Number.isInteger(raw.exportedAt)) return { ok: false, error: 'notBackup' };

  const tables = raw.tables;
  for (const name of TABLE_NAMES) {
    const rows = tables[name];
    if (!Array.isArray(rows)) return { ok: false, error: 'notBackup' };
    const cols = Object.entries(TABLES[name]) as [string, Col][];
    for (const row of rows) {
      if (!isObj(row) || !cols.every(([c, t]) => cellOk(row[c], t))) return { ok: false, error: 'notBackup' };
    }
  }
  // getSetting() JSON-parses every value; one bad value would break reminders after import.
  if (!(tables.setting as Row[]).every((r) => parses(String(r.value)))) return { ok: false, error: 'notBackup' };
  return { ok: true, backup: migrateBackup(raw as unknown as Backup, currentSchema) };
}

/** Brings an older backup up to the current schema. Only schema 1 exists so far. */
export function migrateBackup(b: Backup, currentSchema: number): Backup {
  // Add a step here for each new migration, e.g. if (b.schemaVersion < 2) { ... }
  return { ...b, schemaVersion: currentSchema };
}

const csvCell = (v: string | number | null): string => {
  const s = v == null ? '' : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function toCsv(header: string[], rows: (string | number | null)[][]): string {
  return [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

export function wordsCsv(progress: readonly Row[], wordName: (id: string) => string | undefined): string {
  return toCsv(
    ['word', 'level', 'introduced', 'next due', 'reviews', 'lapses'],
    progress.map((p) => [
      wordName(String(p.word_id)) ?? String(p.word_id),
      levelName(Number(p.level)),
      p.introduced_on,
      p.due_on,
      p.review_count,
      p.lapse_count,
    ]),
  );
}

export function journalCsv(entries: readonly Row[], wordName: (id: string) => string | undefined): string {
  const sorted = [...entries].sort((a, b) => Number(a.created_at) - Number(b.created_at));
  return toCsv(
    ['date', 'word', 'sentence'],
    sorted.map((e) => [toLocalDate(new Date(Number(e.created_at))), wordName(String(e.word_id)) ?? String(e.word_id), e.text]),
  );
}

/** "1 Dec 2026 (12 words, 7 sentences)" for the import confirmation. */
export function describeBackup(b: Backup): string {
  const day = toLocalDate(new Date(b.exportedAt));
  const words = b.tables.word_progress.length;
  const sentences = b.tables.journal_entry.length;
  const plural = (n: number, s: string): string => `${n} ${s}${n === 1 ? '' : 's'}`;
  return `${shortDate(day)} ${day.slice(0, 4)} (${plural(words, 'word')}, ${plural(sentences, 'sentence')})`;
}
