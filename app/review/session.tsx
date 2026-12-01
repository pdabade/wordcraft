import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChoiceQuestion } from '@/src/components/exercises/ChoiceQuestion';
import { RatingBar } from '@/src/components/exercises/RatingBar';
import { SentenceExercise } from '@/src/components/exercises/SentenceExercise';
import type { Exercise } from '@/src/domain/srs';
import { useReviewSession } from '@/src/stores/reviewSession';
import { useToday } from '@/src/stores/today';
import { useTheme } from '@/src/theme';

const SECTION: Record<Exercise, string> = {
  recall: 'Recall the meaning',
  context: 'Contextual usage',
  cloze: 'Fill in the blank',
  sentence: 'Write a sentence',
};

export default function ReviewSessionScreen(): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const insets = useSafeAreaInsets();
  const today = useToday((s) => s.today);
  const s = useReviewSession();

  // Start once per open; leaving discards the session (ratings already given are saved).
  useEffect(() => {
    useReviewSession.getState().start(today);
    return useReviewSession.getState().reset;
  }, [today]);

  const close = (): void => router.back();
  const prose = { color: colors.ink, fontFamily: fonts.serif };

  if (s.phase === 'done') {
    return (
      <View style={[styles.center, { backgroundColor: colors.ground, paddingTop: insets.top }]}>
        <Text style={[prose, { fontSize: type.title }]}>Session complete</Text>
        <Text style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body }}>{s.reviewed} reviewed</Text>
        <Pressable accessibilityRole="button" onPress={close} style={[styles.primary, { backgroundColor: colors.ink, alignSelf: 'stretch' }]}>
          <Text style={{ color: colors.onInk, fontFamily: fonts.sansSemiBold, fontSize: type.body + 2 }}>Done</Text>
        </Pressable>
      </View>
    );
  }

  const item = s.items[s.index];
  if (!item) return <View style={{ flex: 1, backgroundColor: colors.ground }} />;
  const q = item.questions[s.sub];
  const exercise = item.exercises[s.sub];
  const moreQuestions = s.sub < item.questions.length - 1 && s.allCorrect;
  const italic = { fontFamily: fonts.serifItalic };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: colors.ground }}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close" hitSlop={8} style={styles.icon}>
          <Ionicons name="close" size={24} color={colors.muted} />
        </Pressable>
        <View style={[styles.track, { backgroundColor: colors.hairline }]}>
          <View style={{ width: `${(s.index / s.items.length) * 100}%`, height: '100%', backgroundColor: colors.ink, borderRadius: 2 }} />
        </View>
        <Text style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body }}>
          {s.index + 1} of {s.items.length}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={{ color: colors.accent, fontFamily: fonts.sansSemiBold, fontSize: type.label, letterSpacing: type.labelTracking, textTransform: 'uppercase' }}>
          {SECTION[exercise]}
        </Text>
        <Text style={[prose, { fontSize: type.title - 4, lineHeight: (type.title - 4) * 1.25 }]} accessibilityRole="header">
          {q.kind === 'recall' ? (
            <>
              What does <Text style={italic}>{q.word}</Text> mean?
            </>
          ) : q.kind === 'context' ? (
            <>
              Which sentence uses <Text style={italic}>{q.word}</Text> correctly?
            </>
          ) : q.kind === 'cloze' ? (
            'Choose the word that fits.'
          ) : (
            <Text style={italic}>{q.word}</Text>
          )}
        </Text>
        {q.kind === 'sentence' ? (
          <SentenceExercise key={`${s.index}`} task={q} saved={s.phase === 'answered'} onSave={s.saveSentence} />
        ) : (
          <ChoiceQuestion q={q} chosen={s.chosen} onChoose={s.choose} />
        )}
      </ScrollView>

      {s.phase === 'answered' ? (
        <View style={[styles.footer, { paddingBottom: insets.bottom + 12 }]}>
          {moreQuestions ? (
            <Pressable accessibilityRole="button" onPress={s.nextQuestion} style={[styles.primary, { backgroundColor: colors.ink }]}>
              <Text style={{ color: colors.onInk, fontFamily: fonts.sansSemiBold, fontSize: type.body + 2 }}>Next</Text>
            </Pressable>
          ) : (
            <RatingBar today={s.today} ratings={s.ratings()} preview={s.preview} onRate={s.rate} />
          )}
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 24, paddingBottom: 8 },
  icon: { minWidth: 44, minHeight: 44, justifyContent: 'center' },
  track: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  body: { padding: 24, gap: 20 },
  footer: { paddingHorizontal: 24, paddingTop: 12 },
  primary: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
});
