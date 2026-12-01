import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChoiceQuestion } from '@/src/components/exercises/ChoiceQuestion';
import { getWord } from '@/src/content';
import { useChallenge } from '@/src/stores/challenge';
import { useToday } from '@/src/stores/today';
import { useTheme } from '@/src/theme';

const SECTION = { recall: 'Recall the meaning', context: 'Contextual usage', cloze: 'Fill in the blank' } as const;

export default function ChallengeScreen(): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const insets = useSafeAreaInsets();
  const today = useToday((s) => s.today);
  const s = useChallenge();

  // Leaving early abandons the attempt; unfinished attempts never count.
  useEffect(() => {
    useChallenge.getState().start(today);
    return useChallenge.getState().reset;
  }, [today]);

  const close = (): void => router.back();
  const serif = { color: colors.ink, fontFamily: fonts.serif };
  const primary = (label: string, onPress: () => void): React.JSX.Element => (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.primary, { backgroundColor: colors.ink }]}>
      <Text style={{ color: colors.onInk, fontFamily: fonts.sansSemiBold, fontSize: type.body + 2 }}>{label}</Text>
    </Pressable>
  );

  if (s.result) {
    const missed = s.result.missed.map((id) => getWord(id)?.word ?? id);
    return (
      <View style={[styles.center, { backgroundColor: colors.ground, paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
        <Text style={[serif, { fontSize: type.word }]}>
          {s.result.score} of {s.result.total}
        </Text>
        <Text style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body + 1, textAlign: 'center' }}>
          {missed.length ? (
            <>
              Revise these: <Text style={{ fontFamily: fonts.serifItalic, color: colors.ink }}>{missed.join(', ')}</Text>
            </>
          ) : (
            'Nothing to revise'
          )}
        </Text>
        <View style={{ alignSelf: 'stretch' }}>{primary('Done', close)}</View>
      </View>
    );
  }

  const q = s.questions[s.index];
  // Blank until start() has run for today, so the empty message never flashes.
  if (!q && s.today !== today) return <View style={{ flex: 1, backgroundColor: colors.ground }} />;
  if (!q) {
    return (
      <View style={[styles.center, { backgroundColor: colors.ground, paddingTop: insets.top, paddingBottom: insets.bottom + 12 }]}>
        <Text style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body + 1, textAlign: 'center' }}>Nothing to quiz this week.</Text>
        <View style={{ alignSelf: 'stretch' }}>{primary('Close', close)}</View>
      </View>
    );
  }
  const italic = { fontFamily: fonts.serifItalic };

  return (
    <View style={{ flex: 1, backgroundColor: colors.ground }}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close" hitSlop={8} style={styles.icon}>
          <Ionicons name="close" size={24} color={colors.muted} />
        </Pressable>
        <View style={[styles.track, { backgroundColor: colors.hairline }]}>
          <View style={{ width: `${(s.index / s.questions.length) * 100}%`, height: '100%', backgroundColor: colors.ink }} />
        </View>
        <Text style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body }}>
          {s.index + 1} of {s.questions.length}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={{ color: colors.accent, fontFamily: fonts.sansSemiBold, fontSize: type.label, letterSpacing: type.labelTracking, textTransform: 'uppercase' }}>
          {SECTION[q.kind]}
        </Text>
        <Text accessibilityRole="header" style={[serif, { fontSize: type.title - 4, lineHeight: (type.title - 4) * 1.25 }]}>
          {q.kind === 'recall' ? (
            <>
              What does <Text style={italic}>{q.word}</Text> mean?
            </>
          ) : q.kind === 'context' ? (
            <>
              Which sentence uses <Text style={italic}>{q.word}</Text> correctly?
            </>
          ) : (
            'Choose the word that fits.'
          )}
        </Text>
        <ChoiceQuestion key={s.index} q={q} chosen={s.chosen} onChoose={s.choose} />
      </ScrollView>
      {s.chosen != null ? <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>{primary('Next', s.next)}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 24, paddingBottom: 8 },
  icon: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  track: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  body: { padding: 24, gap: 20 },
  footer: { paddingHorizontal: 24, paddingTop: 12 },
  primary: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
