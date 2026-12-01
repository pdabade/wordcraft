import { FlatList, StyleSheet, Text } from 'react-native';
import { weekLabel } from '@/src/domain/dates';
import { useProgress } from '@/src/stores/progress';
import { useTheme } from '@/src/theme';

export default function PastWeeksScreen(): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const weeks = useProgress((s) => s.weeks);
  return (
    <FlatList
      style={{ backgroundColor: colors.ground }}
      contentContainerStyle={styles.root}
      data={weeks}
      keyExtractor={(w) => w.weekKey}
      ListHeaderComponent={
        <Text accessibilityRole="header" style={{ color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.title, marginBottom: 12 }}>
          Past weeks
        </Text>
      }
      renderItem={({ item: w }) => (
        <Text style={[styles.row, { borderTopColor: colors.hairline, color: colors.ink, fontFamily: fonts.sans, fontSize: type.body + 1 }]}>
          {weekLabel(w.weekKey)} · best {w.best.score} of {w.best.total} · latest {w.latest.score}
        </Text>
      )}
    />
  );
}

const styles = StyleSheet.create({
  root: { padding: 24 },
  row: { paddingVertical: 16, borderTopWidth: StyleSheet.hairlineWidth },
});
