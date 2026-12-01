// Bank overview for each new batch. Usage: npm run -s content:stats [-- --since <git ref>]
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import type { ContentFile } from '../src/content/types.ts';

const file = JSON.parse(readFileSync(new URL('../src/content/words.json', import.meta.url), 'utf8')) as ContentFile;
const tally = (key: 'difficulty' | 'partOfSpeech'): string =>
  Object.entries(Object.groupBy(file.words, (w) => w[key]))
    .map(([k, v]) => `${k} ${v?.length ?? 0}`)
    .join(', ');

console.log(`Version ${file.version}: ${file.words.length} words, highest seq ${Math.max(...file.words.map((w) => w.seq))}`);
console.log(`Difficulty: ${tally('difficulty')}`);
console.log(`Part of speech: ${tally('partOfSpeech')}`);

const sinceArg = process.argv.indexOf('--since');
if (sinceArg !== -1) {
  const ref = process.argv[sinceArg + 1];
  // Read-only: added "id" lines in the diff are the new entries.
  const diff = execFileSync('git', ['diff', ref, '-U0', '--', 'src/content/words.json'], { encoding: 'utf8' });
  const added = [...diff.matchAll(/^\+\s*"id":\s*"([^"]+)"/gm)].map((m) => m[1]);
  console.log(`New since ${ref} (${added.length}): ${added.join(', ') || 'none'}`);
}
