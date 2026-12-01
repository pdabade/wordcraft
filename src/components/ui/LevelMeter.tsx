import { StyleSheet, View } from 'react-native';
import { useTheme } from '@/src/theme';

export function LevelMeter({ level }: { level: number }): React.JSX.Element {
  const { colors } = useTheme();
  return (
    <View style={styles.meter} accessibilityLabel={`Level ${level} of 4`}>
      {[1, 2, 3, 4].map((i) => (
        <View key={i} style={[styles.seg, { backgroundColor: i <= level ? colors.accent : colors.hairline }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  meter: { flexDirection: 'row', gap: 4 },
  seg: { width: 22, height: 4, borderRadius: 2 },
});
