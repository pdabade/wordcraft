// Renders words.json as Markdown in lesson-card order, for reading content before the M2 lesson screen exists.
// Usage: npm run -s print:lessons [-- --from <seq>] > lessons.md
import { readFileSync } from 'node:fs';
import type { ContentFile } from '../src/content/types.ts';

const file = JSON.parse(readFileSync(new URL('../src/content/words.json', import.meta.url), 'utf8')) as ContentFile;
const list = (items: string[]): string => items.map((s) => `- ${s}`).join('\n');
const out: string[] = [];
const fromArg = process.argv.indexOf('--from');
const from = fromArg === -1 ? 1 : Number(process.argv[fromArg + 1]);

for (const w of [...file.words].filter((x) => x.seq >= from).sort((a, b) => a.seq - b.seq)) {
  const ex = w.exercises;
  out.push(`# ${w.seq}. ${w.word}  (${w.difficulty}, ${w.story.trim().split(/\s+/).length}-word story)

## 1. The word
**${w.word}** ${w.ipa} · ${w.respelling} · *${w.partOfSpeech}*

${w.definition}

${w.simpleExplanation}

## 2. The story
${w.story}

## 3. Origin and memory hook
${w.etymology}

*${w.mnemonic}*

## 4. In use
${list(w.examples)}

## 5. Watch out
Similar: ${w.synonyms.join(', ')}
Opposite: ${w.antonyms.join(', ')}

Common mistakes:
${list(w.commonMistakes)}

## 6. Your turn
${w.usageChallenge}

## Exercise material
Wrong meanings: ${ex.meaningDistractors.join(' | ')}

Used well:
${list(ex.contextCorrect)}

Misused:
${list(ex.contextIncorrect.map((c) => `${c.sentence} — ${c.why}`))}

Blanks:
${list(ex.clozes.map((c) => `${c.sentence} → ${c.answer}`))}
`);
}
console.log(out.join('\n---\n\n'));
