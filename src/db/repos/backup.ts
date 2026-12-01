import { TABLE_NAMES, TABLES, type Backup, type Row, type TableName } from '@/src/domain/backup';
import { getDb } from '../client';

export function schemaVersion(): number {
  return getDb().getFirstSync<{ user_version: number }>('PRAGMA user_version')?.user_version ?? 0;
}

export function readAllTables(): Record<TableName, Row[]> {
  const db = getDb();
  return Object.fromEntries(
    TABLE_NAMES.map((t) => {
      const cols = Object.keys(TABLES[t]).join(', ');
      return [t, db.getAllSync<Row>(`SELECT ${cols} FROM ${t} ORDER BY rowid`)];
    }),
  ) as Record<TableName, Row[]>;
}

/** Replaces every table in one transaction; any failure leaves the current data untouched. */
export function replaceAllTables(tables: Backup['tables']): void {
  const db = getDb();
  db.withTransactionSync(() => {
    // Children before parents for the challenge_answer foreign key.
    for (const t of [...TABLE_NAMES].reverse()) db.execSync(`DELETE FROM ${t}`);
    for (const t of TABLE_NAMES) {
      const cols = Object.keys(TABLES[t]);
      const sql = `INSERT INTO ${t} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`;
      for (const row of tables[t]) db.runSync(sql, cols.map((c) => row[c] ?? null));
    }
  });
}
