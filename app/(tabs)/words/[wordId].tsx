import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EntryRow } from '@/src/components/journal/EntryRow';
import { LevelMeter } from '@/src/components/ui/LevelMeter';
import { useReloadOnFocus } from '@/src/components/ui/useReloadOnFocus';
import { getWord } from '@/src/content';
import { dueLabel, levelName } from '@/src/domain/levels';
import { useJournal } from '@/src/stores/journal';
import { useToday } from '@/src/stores/today';
import { useWords } from '@/src/stores/words';
import { useTheme } from '@/src/theme';

export default function WordScreen(): React.JSX.Element | null {
  const { colors, fonts, type } = useTheme();
  const { wordId } = useLocalSearchParams<{ wordId: string }>();
  const word = getWord(wordId);
  const progress = useWords((s) => s.items.find((p) => p.wordId === wordId));
  const entries = useJournal((s) => s.all).filter((e) => e.wordId === wordId);
  const today = useToday((s) => s.today);
  const reload = useCallback(() => {
    useWords.getState().load();
    useJournal.getState().load();
  }, []);
  useReloadOnFocus(reload);

  if (!word) return null;
  const checked = entries.some((e) => e.selfChecked);
  const meta = { color: colors.muted, fontFamily: fonts.sans, fontSize: type.body };
  const label = { color: colors.accent, fontFamily: fonts.sansSemiBold, fontSize: type.label, letterSpacing: type.labelTracking, textTransform: 'uppercase' as const };

  return (
    <ScrollView style={{ backgroundColor: colors.ground }} contentContainerStyle={styles.root}>
      <Text accessibilityRole="header" style={{ color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.title + 6 }}>
        {word.word}
      </Text>
      <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.definition, lineHeight: type.definition * 1.35 }}>{word.definition}</Text>
      {progress ? (
        <View style={styles.row}>
          <LevelMeter level={progress.level} />
          <Text style={meta}>
            {levelName(progress.level)} · {dueLabel(today, progress.dueOn)}
          </Text>
        </View>
      ) : null}
      <Pressable accessibilityRole="button" onPress={() => router.push(`/lesson/${word.id}`)} style={[styles.outline, { borderColor: colors.hairline }]}>
        <Text style={{ color: colors.ink, fontFamily: fonts.sansMedium, fontSize: type.body + 1 }}>Read lesson</Text>
      </Pressable>

      <View style={styles.row}>
        <Ionicons name={checked ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={checked ? colors.correctText : colors.muted} />
        <Text style={[meta, checked && { color: colors.correctText }]}>Mastery needs one checked sentence</Text>
      </View>

      <Text style={[label, { marginTop: 12 }]}>Journal</Text>
      {entries.map((e) => (
        <EntryRow key={e.id} entry={e} onPress={() => router.push({ pathname: '/journal/edit', params: { entryId: String(e.id) } })} />
      ))}
      <Pressable
        accessibilityRole="button"
        onPress={() => router.push({ pathname: '/journal/edit', params: { wordId: word.id, source: 'manual' } })}
        style={[styles.outline, { borderColor: colors.accent }]}
      >
        <Text style={{ color: colors.accent, fontFamily: fonts.sansMedium, fontSize: type.body + 1 }}>Add a sentence</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { padding: 24, gap: 14 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  outline: { minHeight: 48, borderWidth: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});
