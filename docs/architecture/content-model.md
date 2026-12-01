# Content model

Each word carries its full lesson plus the raw material for every exercise, so revision quality is authored, not guessed. Ids are stable slugs and are never reused or renamed. Word order is a fixed `seq` that rotates intermediate, advanced and very advanced.

```ts
export type Difficulty = 'intermediate' | 'advanced' | 'very_advanced';

export interface WordEntry {
  id: string;                 // stable slug, e.g. "laconic"
  seq: number;                // teaching order, 1..365
  word: string;
  forms: string[];            // inflections and derivatives, used to match blanks
  ipa: string;
  respelling: string;         // e.g. "luh-KON-ik"
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'adverb';
  difficulty: Difficulty;
  definition: string;
  simpleExplanation: string;
  story: string;              // 60-120 words
  etymology: string;
  mnemonic: string;
  examples: string[];         // 2-3
  synonyms: string[];
  antonyms: string[];
  commonMistakes: string[];   // also the self-check list for your sentences
  usageChallenge: string;
  exercises: {
    meaningDistractors: string[];                          // 3 plausible wrong definitions
    contextCorrect: string[];                              // 2+ sentences using it well
    contextIncorrect: { sentence: string; why: string }[]; // 2+ misuses, each explained
    clozes: { sentence: string; answer: string }[];        // "___" marks the gap; answer is one of forms
  };
}

export interface ContentFile { version: number; words: WordEntry[]; }
```

Example entry, abridged:

```json
{
  "id": "laconic",
  "seq": 1,
  "word": "laconic",
  "forms": ["laconic", "laconically"],
  "ipa": "/ləˈkɒnɪk/",
  "respelling": "luh-KON-ik",
  "partOfSpeech": "adjective",
  "difficulty": "intermediate",
  "definition": "Using very few words; brief to the point of seeming curt.",
  "simpleExplanation": "Someone laconic says a lot with very little.",
  "etymology": "From Greek Lakōnikos, 'of Laconia', the region of Sparta, whose people were famous for terse replies.",
  "mnemonic": "LACk Of Nouns, Interjections, Chatter: a laconic reply lacks extra words.",
  "examples": [
    "Her laconic reply, 'Noted,' told us the matter was closed.",
    "The coach was laconic in interviews but animated in the dressing room."
  ],
  "synonyms": ["terse", "succinct", "pithy"],
  "antonyms": ["verbose", "garrulous", "long-winded"],
  "commonMistakes": [
    "Using it to mean shy or quiet: a laconic person may speak readily, just briefly.",
    "Using it for written length alone without the sense of deliberate economy."
  ],
  "exercises": {
    "meaningDistractors": ["Lazy and slow to act", "Sad and withdrawn", "Sharply sarcastic"],
    "contextIncorrect": [
      { "sentence": "He was too laconic to attend the party.", "why": "Laconic describes speech, not shyness." }
    ],
    "clozes": [
      { "sentence": "Asked how the exam went, he answered ___: 'Done.'", "answer": "laconically" }
    ]
  }
}
```

## Validator

`scripts/validate-content.ts` checks every entry before a build:
- unique `id` and `seq`
- required counts: 2-3 examples, 3 distractors, 2+ contexts each way
- every cloze has exactly one `___` and an answer listed in `forms`
- difficulty never repeats more than twice in a row
