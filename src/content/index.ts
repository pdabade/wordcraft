import file from './words.json';
import type { ContentFile, WordEntry } from './types';

const content = file as ContentFile;
const byId = new Map(content.words.map((w) => [w.id, w]));
const bySeq = new Map(content.words.map((w) => [w.seq, w]));

export const contentVersion: number = content.version;

export function getWord(id: string): WordEntry | undefined {
  return byId.get(id);
}

export function getBySeq(seq: number): WordEntry | undefined {
  return bySeq.get(seq);
}

export function allWords(): readonly WordEntry[] {
  return content.words;
}
