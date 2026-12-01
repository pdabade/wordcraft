import { Pressable, StyleSheet, Text, View } from 'react-native';
import { daysBetween, type LocalDate } from '@/src/domain/dates';
import type { Rating } from '@/src/domain/srs';
import { useTheme } from '@/src/theme';

const LABEL: Record<Rating, string> = { forgot: 'Forgot', hard: 'Hard', easy: 'Easy' };

function returns(today: LocalDate, due: LocalDate): string {
  const n = daysBetween(today, due);
  return n === 1 ? 'tomorrow' : `in ${n} days`;
}

interface Props {
  today: LocalDate;
  ratings: Rating[];
  preview: (r: Rating) => LocalDate;
  onRate: (r: Rating) => void;
}

export function RatingBar({ today, ratings, preview, onRate }: Props): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  return (
    <View style={styles.root}>
      <Text style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body, textAlign: 'center' }}>How well did you remember it?</Text>
      <View style={styles.row}>
        {ratings.map((r) => {
          const primary = r === ratings[ratings.length - 1];
          const fg = primary ? colors.onInk : colors.ink;
          const when = returns(today, preview(r));
          return (
            <Pressable
              key={r}
              onPress={() => onRate(r)}
              accessibilityRole="button"
              accessibilityLabel={`${LABEL[r]}, returns ${when}`}
              style={[styles.btn, { borderColor: colors.hairline, backgroundColor: primary ? colors.ink : colors.ground }]}
            >
              <Text style={{ color: fg, fontFamily: fonts.sansSemiBold, fontSize: type.body + 2 }}>{LABEL[r]}</Text>
              <Text style={{ color: fg, fontFamily: fonts.sans, fontSize: type.body - 1, opacity: 0.8 }}>{when}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  row: { flexDirection: 'row', gap: 10 },
  btn: { flex: 1, minHeight: 60, borderWidth: 1, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
