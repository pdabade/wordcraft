import { describeBackup, journalCsv, TABLE_NAMES, toCsv, validateBackup, wordsCsv, type Backup } from '@/src/domain/backup';

const empty = Object.fromEntries(TABLE_NAMES.map((t) => [t, []])) as unknown as Backup['tables'];
const backup = (over: Partial<Backup> = {}): Backup => ({
  app: 'wordcraft',
  schemaVersion: 1,
  contentVersion: 1,
  exportedAt: new Date('2026-12-01T06:00:00Z').getTime(),
  tables: {
    ...empty,
    word_progress: [
      { word_id: 'laconic', level: 2, step: 1, due_on: '2026-12-04', introduced_on: '2026-11-30', mastered_on: null, review_count: 1, lapse_count: 0, last_reviewed_at: 1 },
    ],
    journal_entry: [{ id: 3, word_id: 'laconic', text: 'He said, "Done."', self_checked: 1, source: 'lesson', created_at: 5, updated_at: 5 }],
    challenge_attempt: [{ id: 1, week_key: '2026-W49', started_at: 1, completed_at: null, score: null, total: 5 }],
  },
  ...over,
});

describe('validateBackup', () => {
  it('accepts a round-tripped backup', () => {
    const b = backup();
    expect(validateBackup(JSON.parse(JSON.stringify(b)), 1)).toEqual({ ok: true, backup: b });
  });

  it('rejects things that are not a Wordcraft backup', () => {
    expect(validateBackup('nope', 1)).toEqual({ ok: false, error: 'notBackup' });
    expect(validateBackup({ ...backup(), app: 'other' }, 1)).toEqual({ ok: false, error: 'notBackup' });
    const { setting: _gone, ...missing } = backup().tables;
    expect(validateBackup({ ...backup(), tables: missing }, 1)).toEqual({ ok: false, error: 'notBackup' });
  });

  it('rejects a row with a wrong or missing field', () => {
    const b = backup();
    const bad = { ...b, tables: { ...b.tables, word_progress: [{ ...b.tables.word_progress[0], level: '2' }] } };
    expect(validateBackup(bad, 1).ok).toBe(false);
    const missing = { ...b, tables: { ...b.tables, daily_lesson: [{ local_date: '2026-12-01' }] } };
    expect(validateBackup(missing, 1).ok).toBe(false);
  });

  it('refuses a newer schema and accepts an older one', () => {
    expect(validateBackup(backup({ schemaVersion: 2 }), 1)).toEqual({ ok: false, error: 'newer' });
    const older = validateBackup(backup({ schemaVersion: 1 }), 2);
    expect(older.ok && older.backup.schemaVersion).toBe(2);
  });

  it('refuses a setting value that is not JSON', () => {
    const b = backup();
    const withSetting = (value: string): Backup => ({ ...b, tables: { ...b.tables, setting: [{ key: 'reminders', value }] } });
    expect(validateBackup(withSetting('abc'), 1)).toEqual({ ok: false, error: 'notBackup' });
    expect(validateBackup(withSetting('{"daily":{"enabled":true}}'), 1).ok).toBe(true);
  });
});

describe('CSV', () => {
  it('escapes commas, quotes and line breaks', () => {
    expect(toCsv(['a', 'b'], [['x, y', 'say "hi"'], ['line\nbreak', null]])).toBe('a,b\r\n"x, y","say ""hi"""\r\n"line\nbreak",\r\n');
  });

  it('builds words and journal files', () => {
    const b = backup();
    const name = (id: string): string | undefined => (id === 'laconic' ? 'laconic' : undefined);
    expect(wordsCsv(b.tables.word_progress, name)).toBe('word,level,introduced,next due,reviews,lapses\r\nlaconic,Familiar,2026-11-30,2026-12-04,1,0\r\n');
    expect(journalCsv(b.tables.journal_entry, name)).toBe('date,word,sentence\r\n1970-01-01,laconic,"He said, ""Done."""\r\n');
  });

  it('describes a backup for the confirmation', () => {
    expect(describeBackup(backup())).toBe('1 Dec 2026 (1 word, 1 sentence)');
  });
});
