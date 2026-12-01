export interface Colors {
  ground: string;
  surface: string;
  ink: string;
  muted: string;
  hairline: string;
  accent: string;
  accentTint: string;
  onInk: string;
  correct: string;
  correctTint: string;
  correctText: string;
}

export const light: Colors = {
  ground: '#F6F3EC',
  surface: '#FBF9F4',
  ink: '#1E1C19',
  muted: '#625D55',
  hairline: '#E2DCD0',
  accent: '#8C3A2B',
  accentTint: '#F1E4DF',
  onInk: '#F6F3EC',
  correct: '#3E6B55',
  correctTint: '#E6EEE8',
  correctText: '#2F5A45',
};

export const dark: Colors = {
  ground: '#16181C',
  surface: '#1F2227',
  ink: '#ECE7DF',
  muted: '#A39F98',
  hairline: '#30343A',
  accent: '#D7A35A',
  accentTint: '#3A3122',
  onInk: '#16181C',
  correct: '#8CC4A4',
  correctTint: '#1F2E27',
  correctText: '#8CC4A4',
};

export const fonts = {
  serif: 'Newsreader_400Regular',
  serifItalic: 'Newsreader_400Regular_Italic',
  serifMedium: 'Newsreader_500Medium',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
} as const;

export const type = {
  word: 58,
  title: 34,
  definition: 21,
  story: 18,
  body: 15,
  label: 12,
  labelTracking: 1.2, // 0.1em of 12pt
} as const;
