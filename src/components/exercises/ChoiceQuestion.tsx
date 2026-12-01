import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ChoiceQuestion as Q } from '@/src/domain/questions';
import { useTheme } from '@/src/theme';

interface Props {
  q: Q;
  chosen: number | null;
  onChoose: (i: number) => void;
}

export function ChoiceQuestion({ q, chosen, onChoose }: Props): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const answered = chosen != null;
  const small = { fontFamily: fonts.sansSemiBold, fontSize: type.label, letterSpacing: type.labelTracking, textTransform: 'uppercase' as const };

  return (
    <View style={styles.list}>
      {q.sentence ? (
        <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.story, lineHeight: type.story * 1.45, marginBottom: 8 }}>
          {q.sentence}
        </Text>
      ) : null}
      {q.options.map((o, i) => {
        const showRight = answered && o.correct;
        const mine = chosen === i;
        const tag = showRight ? (mine ? 'Your answer · correct' : 'Correct') : answered && mine ? 'Your answer' : null;
        return (
          <Pressable
            key={o.text}
            disabled={answered}
            onPress={() => onChoose(i)}
            accessibilityRole="button"
            accessibilityState={{ disabled: answered, selected: mine }}
            style={[
              styles.option,
              {
                borderColor: showRight ? colors.correct : mine ? colors.ink : colors.hairline,
                backgroundColor: showRight ? colors.correctTint : colors.ground,
              },
            ]}
          >
            {tag ? (
              <View style={styles.tag}>
                {showRight ? <Ionicons name="checkmark" size={16} color={colors.correctText} /> : null}
                <Text style={[small, { color: showRight ? colors.correctText : colors.muted }]}>{tag}</Text>
              </View>
            ) : null}
            <Text style={{ color: answered && !showRight ? colors.muted : colors.ink, fontFamily: fonts.sans, fontSize: type.body + 1, lineHeight: (type.body + 1) * 1.45 }}>
              {o.text}
            </Text>
            {answered && o.why ? <Text style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body }}>{o.why}</Text> : null}
          </Pressable>
        );
      })}
      {answered ? (
        <Text style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body, lineHeight: type.body * 1.5, marginTop: 8 }}>
          {q.explanation}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  option: { borderWidth: 1, borderRadius: 16, padding: 18, gap: 8, minHeight: 44 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
