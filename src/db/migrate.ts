import type { SQLiteDatabase } from 'expo-sqlite';

export type MigratableDb = Pick<SQLiteDatabase, 'execSync' | 'getFirstSync' | 'withTransactionSync'>;

/** Runs each pending migration in its own transaction; returns the final version. */
export function migrate(db: MigratableDb, migrations: readonly string[]): number {
  let version = db.getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
  while (version < migrations.length) {
    const next = version + 1;
    db.withTransactionSync(() => {
      db.execSync(migrations[next - 1]);
      // user_version lives in the DB header, so it commits or rolls back with the migration.
      db.execSync(`PRAGMA user_version = ${next}`);
    });
    version = next;
  }
  return version;
}
