/** Case-insensitive match on the word itself or its definition. */
export function matchesWord(w: { word: string; definition: string }, term: string): boolean {
  const t = term.trim().toLowerCase();
  return !t || w.word.toLowerCase().includes(t) || w.definition.toLowerCase().includes(t);
}

/** The most recently introduced word that has no sentence yet. */
export function nudgeWordId(
  progress: readonly { wordId: string; introducedOn: string }[],
  withSentences: ReadonlySet<string>,
): string | null {
  const latest = [...progress].sort((a, b) => b.introducedOn.localeCompare(a.introducedOn));
  return latest.find((p) => !withSentences.has(p.wordId))?.wordId ?? null;
}

/** Escapes LIKE wildcards so a user's % or _ is matched literally (used with ESCAPE '\'). */
export function likePattern(term: string): string {
  return `%${term.trim().replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}
