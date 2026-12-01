import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/src/theme';

/** M0 stand-in for a tab until its milestone builds the real screen. */
export function Placeholder({ title }: { title: string }): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.root, { paddingTop: top + 24, backgroundColor: colors.ground }]}>
      <Text accessibilityRole="header" style={{ color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.title }}>
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, paddingHorizontal: 24 } });
