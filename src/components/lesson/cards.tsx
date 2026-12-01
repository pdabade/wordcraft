import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { WordEntry } from '@/src/content/types';
import { useTheme } from '@/src/theme';

export const CARD_TITLES = ['The word', 'The story', 'Origin and memory hook', 'In use', 'Watch out', 'Your turn'] as const;

const DIFFICULTY = { intermediate: 'Intermediate', advanced: 'Advanced', very_advanced: 'Very advanced' } as const;

export function difficultyLabel(w: WordEntry): string {
  return DIFFICULTY[w.difficulty];
}

function useText() {
  const { colors, fonts, type } = useTheme();
  return {
    colors,
    meta: { color: colors.muted, fontFamily: fonts.sans, fontSize: type.body },
    label: {
      color: colors.accent,
      fontFamily: fonts.sansSemiBold,
      fontSize: type.label,
      letterSpacing: type.labelTracking,
      textTransform: 'uppercase' as const,
    },
    serif: { color: colors.ink, fontFamily: fonts.serif, fontSize: type.story, lineHeight: type.story * 1.45 },
    definition: { color: colors.ink, fontFamily: fonts.serif, fontSize: type.definition, lineHeight: type.definition * 1.35 },
    italic: { color: colors.muted, fontFamily: fonts.serifItalic, fontSize: type.body + 2 },
    word: { color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.word, lineHeight: type.word * 1.15 },
  };
}

function Rule(): React.JSX.Element {
  const { colors } = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.hairline }} />;
}

function Section({ title, children }: { title: string; children: React.ReactNode }): React.JSX.Element {
  const t = useText();
  return (
    <View style={styles.section}>
      <Text style={t.label}>{title}</Text>
      {children}
    </View>
  );
}

function List({ items }: { items: string[] }): React.JSX.Element {
  const t = useText();
  return (
    <View style={styles.section}>
      {items.map((s) => (
        <Text key={s} style={t.serif}>
          {s}
        </Text>
      ))}
    </View>
  );
}

const lowerFirst = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1);

function WordCard({ w }: { w: WordEntry }): React.JSX.Element {
  const t = useText();
  return (
    <>
      <Text style={t.meta}>
        Word {w.seq} · {difficultyLabel(w)}
      </Text>
      <Text style={t.word} accessibilityRole="header">
        {w.word}
      </Text>
      <Text style={t.meta}>
        {w.respelling} · {w.ipa} · <Text style={t.italic}>{w.partOfSpeech}</Text>
      </Text>
      <Rule />
      <Text style={t.definition}>{w.definition}</Text>
      <Text style={t.meta}>In plain words: {lowerFirst(w.simpleExplanation)}</Text>
    </>
  );
}

function YourTurn({ w }: { w: WordEntry }): React.JSX.Element {
  const t = useText();
  return (
    <>
      <Text style={t.definition}>{w.usageChallenge}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/journal/edit', params: { wordId: w.id, source: 'lesson' } })}
        style={[styles.outline, { borderColor: t.colors.accent }]}
      >
        <Text style={[t.meta, { color: t.colors.accent }]}>Write it now</Text>
      </Pressable>
    </>
  );
}

export function LessonCard({ w, index }: { w: WordEntry; index: number }): React.JSX.Element {
  const t = useText();
  switch (index) {
    case 0:
      return <WordCard w={w} />;
    case 1:
      return <Text style={t.serif}>{w.story}</Text>;
    case 2:
      return (
        <>
          <Section title="Origin">
            <Text style={t.serif}>{w.etymology}</Text>
          </Section>
          <Section title="Memory hook">
            <Text style={[t.serif, { fontFamily: t.italic.fontFamily }]}>{w.mnemonic}</Text>
          </Section>
        </>
      );
    case 3:
      return <List items={w.examples} />;
    case 4:
      return (
        <>
          <Section title="Similar">
            <Text style={t.serif}>{w.synonyms.join(', ')}</Text>
          </Section>
          <Section title="Opposite">
            <Text style={t.serif}>{w.antonyms.join(', ')}</Text>
          </Section>
          <Section title="Common mistakes">
            <List items={w.commonMistakes} />
          </Section>
        </>
      );
    default:
      return <YourTurn w={w} />;
  }
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  outline: { minHeight: 44, borderWidth: 1, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
