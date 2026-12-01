/** Below this many unseen words, Progress warns that the bank needs a new batch. */
export const RUNWAY_MIN = 30;

/** Unseen words left; at one word a day this is also the number of days of new words. */
export function wordsLeft(totalWords: number, seenCount: number): number {
  return Math.max(0, totalWords - seenCount);
}

export function runwayWarning(totalWords: number, seenCount: number): string | null {
  const n = wordsLeft(totalWords, seenCount);
  return n < RUNWAY_MIN ? `${n} ${n === 1 ? 'word' : 'words'} left in the bank` : null;
}
