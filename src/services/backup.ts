import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { contentVersion, getWord } from '@/src/content';
import { readAllTables, replaceAllTables, schemaVersion } from '@/src/db/repos/backup';
import { describeBackup, journalCsv, validateBackup, wordsCsv, type Backup } from '@/src/domain/backup';
import { todayKey } from '@/src/domain/dates';

const wordName = (id: string): string | undefined => getWord(id)?.word;

async function share(name: string, content: string, mimeType: string, UTI: string): Promise<void> {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(content);
  await Sharing.shareAsync(file.uri, { mimeType, UTI, dialogTitle: name });
}

export async function exportBackup(): Promise<void> {
  const backup: Backup = { app: 'wordcraft', schemaVersion: schemaVersion(), contentVersion, exportedAt: Date.now(), tables: readAllTables() };
  await share(`wordcraft-backup-${todayKey(new Date())}.json`, JSON.stringify(backup), 'application/json', 'public.json');
}

export async function exportWordsCsv(): Promise<void> {
  await share('words.csv', wordsCsv(readAllTables().word_progress, wordName), 'text/csv', 'public.comma-separated-values-text');
}

export async function exportJournalCsv(): Promise<void> {
  await share('journal.csv', journalCsv(readAllTables().journal_entry, wordName), 'text/csv', 'public.comma-separated-values-text');
}

export type PickResult = { kind: 'canceled' } | { kind: 'invalid'; error: 'notBackup' | 'newer' } | { kind: 'ok'; backup: Backup; summary: string };

/** Picks and validates a backup file; nothing is written until importBackup(). */
export async function pickBackup(): Promise<PickResult> {
  const picked = await File.pickFileAsync();
  if (picked.canceled) return { kind: 'canceled' };
  let raw: unknown;
  try {
    raw = JSON.parse(await picked.result.text());
  } catch {
    return { kind: 'invalid', error: 'notBackup' };
  }
  const v = validateBackup(raw, schemaVersion());
  return v.ok ? { kind: 'ok', backup: v.backup, summary: describeBackup(v.backup) } : { kind: 'invalid', error: v.error };
}

export function importBackup(backup: Backup): void {
  replaceAllTables(backup.tables);
}
