// Plain TS with type-only imports so `node` can run it directly (scripts/validate-content.ts).
import type { ContentFile, WordEntry } from './types.ts';

const STRING_FIELDS = [
  'id', 'word', 'ipa', 'respelling', 'partOfSpeech', 'difficulty', 'definition',
  'simpleExplanation', 'story', 'etymology', 'mnemonic', 'usageChallenge',
] as const;
const LIST_FIELDS = ['forms', 'examples', 'synonyms', 'antonyms', 'commonMistakes'] as const;
const POS = ['noun', 'verb', 'adjective', 'adverb'];
const DIFFICULTIES = ['intermediate', 'advanced', 'very_advanced'];

const filled = (s: unknown): boolean => typeof s === 'string' && s.trim().length > 0;
const wordCount = (s: string): number => s.trim().split(/\s+/).length;
const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const usesForm = (text: string, form: string): boolean => new RegExp(`\\b${escape(form)}\\b`, 'i').test(text);

function checkEntry(w: WordEntry): string[] {
  const errs: string[] = [];
  for (const f of STRING_FIELDS) if (!filled(w[f])) errs.push(`${f} is missing or empty`);
  for (const f of LIST_FIELDS) {
    if (!Array.isArray(w[f]) || w[f].length === 0 || !w[f].every(filled)) errs.push(`${f} must be a non-empty list of text`);
  }
  if (!Number.isInteger(w.seq) || w.seq < 1) errs.push('seq must be a positive integer');
  if (!POS.includes(w.partOfSpeech)) errs.push(`partOfSpeech "${w.partOfSpeech}" is not allowed`);
  if (!DIFFICULTIES.includes(w.difficulty)) errs.push(`difficulty "${w.difficulty}" is not allowed`);
  if (filled(w.story)) {
    const n = wordCount(w.story);
    if (n < 60 || n > 120) errs.push(`story has ${n} words (needs 60-120)`);
  }
  if (Array.isArray(w.examples) && (w.examples.length < 2 || w.examples.length > 3)) errs.push('needs 2-3 examples');
  if (filled(w.id) && !/^[a-z]+(-[a-z]+)*$/.test(w.id)) errs.push(`id "${w.id}" must be a lowercase slug`);
  const forms = Array.isArray(w.forms) ? w.forms : [];
  for (const [i, e] of (Array.isArray(w.examples) ? w.examples : []).entries()) {
    if (!forms.some((f) => usesForm(e, f))) errs.push(`example ${i + 1} does not use the word or one of its forms`);
  }
  const self = new Set([w.word, ...forms].map((f) => f.toLowerCase()));
  for (const f of ['synonyms', 'antonyms'] as const) {
    if (Array.isArray(w[f]) && w[f].some((s) => self.has(s.toLowerCase()))) errs.push(`${f} must not include the word itself`);
  }

  const ex = w.exercises;
  if (!ex) return [...errs, 'exercises is missing'];
  if (ex.meaningDistractors?.length !== 3 || !ex.meaningDistractors.every(filled)) errs.push('needs exactly 3 meaningDistractors');
  if (!(ex.contextCorrect?.length >= 2) || !ex.contextCorrect.every(filled)) errs.push('needs 2+ contextCorrect');
  if (!(ex.contextIncorrect?.length >= 2) || !ex.contextIncorrect.every((c) => filled(c.sentence) && filled(c.why))) {
    errs.push('needs 2+ contextIncorrect, each with sentence and why');
  }
  if (!(ex.clozes?.length >= 1)) errs.push('needs at least 1 cloze');
  for (const [i, c] of (ex.clozes ?? []).entries()) {
    if (c.sentence.split('___').length !== 2) errs.push(`cloze ${i + 1} must contain exactly one ___`);
    if (!w.forms?.includes(c.answer)) errs.push(`cloze ${i + 1} answer "${c.answer}" is not in forms`);
  }
  return errs;
}

/** Returns human-readable problems; empty means the file is valid. */
export function validateContent(file: ContentFile): string[] {
  const errs: string[] = [];
  if (!Number.isInteger(file.version) || file.version < 1) errs.push('version must be a positive integer');
  const ids = new Set<string>();
  const seqs = new Set<number>();
  for (const w of file.words) {
    const label = w.id || `seq ${w.seq}`;
    if (ids.has(w.id)) errs.push(`${label}: duplicate id`);
    if (seqs.has(w.seq)) errs.push(`${label}: duplicate seq ${w.seq}`);
    ids.add(w.id);
    seqs.add(w.seq);
    errs.push(...checkEntry(w).map((e) => `${label}: ${e}`));
  }
  const ordered = [...file.words].sort((a, b) => a.seq - b.seq);
  ordered.forEach((w, i) => {
    if (w.seq !== i + 1) errs.push(`seq must run 1..${ordered.length} with no gaps; position ${i + 1} has seq ${w.seq}`);
  });
  for (let i = 2; i < ordered.length; i++) {
    const [a, b, c] = [ordered[i - 2], ordered[i - 1], ordered[i]];
    if (a.difficulty === b.difficulty && b.difficulty === c.difficulty) {
      errs.push(`seq ${a.seq}-${c.seq}: difficulty "${c.difficulty}" three times in a row`);
    }
  }
  return errs;
}

/** Non-blocking: a word's id or base form listed among another word's forms (likely a copy-paste slip). */
export function contentWarnings(file: ContentFile): string[] {
  const warns: string[] = [];
  for (const w of file.words) {
    for (const o of file.words) {
      if (o.id === w.id || !Array.isArray(o.forms)) continue;
      const forms = o.forms.map((f) => f.toLowerCase());
      if (forms.includes(w.id.toLowerCase()) || forms.includes(w.word.toLowerCase())) {
        warns.push(`${o.id}: forms include "${w.word}", which is its own entry (${w.id})`);
      }
    }
  }
  return warns;
}
