import { getDb } from '../client';

export type JournalSource = 'lesson' | 'review' | 'manual';

export function addEntry(wordId: string, text: string, selfChecked: boolean, source: JournalSource, now: number): void {
  getDb().runSync(
    'INSERT INTO journal_entry (word_id, text, self_checked, source, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    wordId,
    text,
    selfChecked ? 1 : 0,
    source,
    now,
    now,
  );
}

export function hasCheckedSentence(wordId: string): boolean {
  return getDb().getFirstSync('SELECT 1 FROM journal_entry WHERE word_id = ? AND self_checked = 1 LIMIT 1', wordId) != null;
}
