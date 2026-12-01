import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReloadOnFocus } from '@/src/components/ui/useReloadOnFocus';
import { getWord } from '@/src/content';
import { dueLabel, levelName } from '@/src/domain/levels';
import { useToday } from '@/src/stores/today';
import { useWords } from '@/src/stores/words';
import { useTheme } from '@/src/theme';

export default function MyWordsScreen(): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const insets = useSafeAreaInsets();
  const { items, load } = useWords();
  const today = useToday((s) => s.today);
  useReloadOnFocus(load);

  // Progress rows whose word left the content bank are kept but hidden.
  const rows = items.flatMap((p) => {
    const w = getWord(p.wordId);
    return w ? [{ p, w }] : [];
  });

  return (
    <FlatList
      style={{ backgroundColor: colors.ground }}
      contentContainerStyle={{ paddingTop: insets.top + 24, paddingHorizontal: 24, paddingBottom: 24 }}
      data={rows}
      keyExtractor={(r) => r.p.wordId}
      ListHeaderComponent={
        <Text accessibilityRole="header" style={{ color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.title, marginBottom: 16 }}>
          My Words
        </Text>
      }
      ListEmptyComponent={<Text style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body }}>Words you learn will appear here.</Text>}
      renderItem={({ item: { p, w } }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(`/lesson/${w.id}`)}
          style={[styles.row, { borderTopColor: colors.hairline }]}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.definition + 1 }}>{w.word}</Text>
            <Text numberOfLines={1} style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body }}>
              {w.definition}
            </Text>
          </View>
          <View style={styles.right}>
            <View style={styles.meter} accessibilityLabel={`Level ${p.level} of 4`}>
              {[1, 2, 3, 4].map((i) => (
                <View key={i} style={[styles.seg, { backgroundColor: i <= p.level ? colors.accent : colors.hairline }]} />
              ))}
            </View>
            <Text style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body - 1 }}>
              {levelName(p.level)} · {dueLabel(today, p.dueOn)}
            </Text>
          </View>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 16, borderTopWidth: StyleSheet.hairlineWidth, minHeight: 44 },
  right: { alignItems: 'flex-end', gap: 8 },
  meter: { flexDirection: 'row', gap: 4 },
  seg: { width: 22, height: 4, borderRadius: 2 },
});
