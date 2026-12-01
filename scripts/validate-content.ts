import { readFileSync } from 'node:fs';
import type { ContentFile } from '../src/content/types.ts';
import { contentWarnings, validateContent } from '../src/content/validate.ts';

const path = new URL('../src/content/words.json', import.meta.url);
const file = JSON.parse(readFileSync(path, 'utf8')) as ContentFile;
const errors = validateContent(file);
const warnings = contentWarnings(file);
if (warnings.length > 0) console.warn(`Warnings (${warnings.length}, not blocking):\n- ${warnings.join('\n- ')}`);

if (errors.length > 0) {
  console.error(`Content invalid (${errors.length} problems):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}
console.log(`Content OK: ${file.words.length} words, version ${file.version}.`);
