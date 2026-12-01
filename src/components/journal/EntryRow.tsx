import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { JournalEntry } from '@/src/db/repos/journal';
import { shortDate, toLocalDate } from '@/src/domain/dates';
import { useTheme } from '@/src/theme';

interface Props {
  entry: JournalEntry;
  /** Omitted on a word's own page, where the word is already the heading. */
  word?: string;
  onPress: () => void;
}

export function EntryRow({ entry, word, onPress }: Props): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const meta = { color: colors.muted, fontFamily: fonts.sans, fontSize: type.body - 1 };
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.row, { borderTopColor: colors.hairline }]}>
      {word ? <Text style={{ color: colors.accent, fontFamily: fonts.serifItalic, fontSize: type.body + 2 }}>{word}</Text> : null}
      <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.story, lineHeight: type.story * 1.4 }}>{entry.text}</Text>
      <View style={styles.meta}>
        <Text style={meta}>{shortDate(toLocalDate(new Date(entry.createdAt)))}</Text>
        {entry.selfChecked ? (
          <>
            <Ionicons name="checkmark" size={14} color={colors.correctText} />
            <Text style={[meta, { color: colors.correctText }]}>Checked</Text>
          </>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { paddingVertical: 16, gap: 6, borderTopWidth: StyleSheet.hairlineWidth, minHeight: 44 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
