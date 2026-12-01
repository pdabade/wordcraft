import { migrate, type MigratableDb } from '@/src/db/migrate';

/** Mimics SQLite: changes made inside a failed transaction, including user_version, are discarded. */
type FakeDb = MigratableDb & { version: number; ran: string[] };

function fakeDb(startVersion = 0): FakeDb {
  const db: FakeDb = {
    version: startVersion,
    ran: [] as string[],
    getFirstSync: (() => ({ user_version: db.version })) as MigratableDb['getFirstSync'],
    execSync(sql: string): void {
      const m = /PRAGMA user_version = (\d+)/.exec(sql);
      if (m) db.version = Number(m[1]);
      else if (sql === 'BOOM') throw new Error('boom');
      else db.ran.push(sql);
    },
    withTransactionSync(task: () => void): void {
      const snapshot = { version: db.version, ran: [...db.ran] };
      try {
        task();
      } catch (e) {
        Object.assign(db, snapshot);
        throw e;
      }
    },
  };
  return db;
}

describe('migrate', () => {
  it('runs pending migrations in order and sets user_version', () => {
    const db = fakeDb();
    expect(migrate(db, ['one', 'two'])).toBe(2);
    expect(db.ran).toEqual(['one', 'two']);
    expect(db.version).toBe(2);
  });

  it('does nothing when already up to date', () => {
    const db = fakeDb(2);
    expect(migrate(db, ['one', 'two'])).toBe(2);
    expect(db.ran).toEqual([]);
  });

  it('runs only migrations newer than the current version', () => {
    const db = fakeDb(1);
    migrate(db, ['one', 'two']);
    expect(db.ran).toEqual(['two']);
  });

  it('rolls back a failing migration and keeps earlier ones', () => {
    const db = fakeDb();
    expect(() => migrate(db, ['one', 'BOOM'])).toThrow('boom');
    expect(db.version).toBe(1);
    expect(db.ran).toEqual(['one']);
  });

  it('ships 001_init creating every table', () => {
    const { migrations } = jest.requireActual('@/src/db/migrations') as { migrations: string[] };
    expect(migrations).toHaveLength(1);
    for (const t of ['word_progress', 'review_log', 'daily_lesson', 'journal_entry', 'challenge_attempt', 'challenge_answer', 'setting']) {
      expect(migrations[0]).toContain(`CREATE TABLE ${t} `);
    }
  });
});
