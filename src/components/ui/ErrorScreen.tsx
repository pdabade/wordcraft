import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/src/theme';

interface Props {
  title: string;
  message: string;
  onRetry: () => void;
}

export function ErrorScreen({ title, message, onRetry }: Props): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.ground }]}>
      <Text style={{ color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.title }}>{title}</Text>
      <Text selectable style={{ color: colors.muted, fontFamily: fonts.sans, fontSize: type.body }}>
        {message}
      </Text>
      <Pressable
        accessibilityRole="button"
        onPress={onRetry}
        style={[styles.button, { backgroundColor: colors.ink }]}
      >
        <Text style={{ color: colors.onInk, fontFamily: fonts.sansMedium, fontSize: type.body }}>Try again</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'center', padding: 24, gap: 16 },
  button: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8, marginTop: 8 },
});
