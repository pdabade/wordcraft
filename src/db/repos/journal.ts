import { likePattern } from '@/src/domain/journal';
import { getDb } from '../client';

export type JournalSource = 'lesson' | 'review' | 'manual';

export interface JournalEntry {
  id: number;
  wordId: string;
  text: string;
  selfChecked: boolean;
  source: JournalSource;
  createdAt: number;
  updatedAt: number;
}

type Row = Omit<JournalEntry, 'selfChecked'> & { selfChecked: number };

const SELECT = `SELECT id, word_id AS wordId, text, self_checked AS selfChecked, source, created_at AS createdAt, updated_at AS updatedAt
  FROM journal_entry`;
const toEntry = (r: Row): JournalEntry => ({ ...r, selfChecked: r.selfChecked === 1 });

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

export function updateEntry(id: number, text: string, selfChecked: boolean, now: number): void {
  getDb().runSync('UPDATE journal_entry SET text = ?, self_checked = ?, updated_at = ? WHERE id = ?', text, selfChecked ? 1 : 0, now, id);
}

export function deleteEntry(id: number): void {
  getDb().runSync('DELETE FROM journal_entry WHERE id = ?', id);
}

export function getEntry(id: number): JournalEntry | null {
  const r = getDb().getFirstSync<Row>(`${SELECT} WHERE id = ?`, id);
  return r ? toEntry(r) : null;
}

/** Newest first. With a term: sentences containing it, or sentences of the given (name-matched) words. */
export function listEntries(term = '', wordIds: readonly string[] = []): JournalEntry[] {
  if (!term.trim()) return getDb().getAllSync<Row>(`${SELECT} ORDER BY created_at DESC`).map(toEntry);
  const marks = wordIds.map(() => '?').join(', ');
  return getDb()
    .getAllSync<Row>(
      `${SELECT} WHERE text LIKE ? ESCAPE '\\' ${wordIds.length ? `OR word_id IN (${marks})` : ''} ORDER BY created_at DESC`,
      [likePattern(term), ...wordIds],
    )
    .map(toEntry);
}

export function wordsWithSentences(): Set<string> {
  return new Set(getDb().getAllSync<{ wordId: string }>('SELECT DISTINCT word_id AS wordId FROM journal_entry').map((r) => r.wordId));
}

export function hasCheckedSentence(wordId: string): boolean {
  return getDb().getFirstSync('SELECT 1 FROM journal_entry WHERE word_id = ? AND self_checked = 1 LIMIT 1', wordId) != null;
}
