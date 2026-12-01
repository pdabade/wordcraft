export type Difficulty = 'intermediate' | 'advanced' | 'very_advanced';

export interface WordEntry {
  id: string;
  seq: number;
  word: string;
  forms: string[];
  ipa: string;
  respelling: string;
  partOfSpeech: 'noun' | 'verb' | 'adjective' | 'adverb';
  difficulty: Difficulty;
  definition: string;
  simpleExplanation: string;
  story: string;
  etymology: string;
  mnemonic: string;
  examples: string[];
  synonyms: string[];
  antonyms: string[];
  commonMistakes: string[];
  usageChallenge: string;
  exercises: {
    meaningDistractors: string[];
    contextCorrect: string[];
    contextIncorrect: { sentence: string; why: string }[];
    clozes: { sentence: string; answer: string }[];
  };
}

export interface ContentFile {
  version: number;
  words: WordEntry[];
}
