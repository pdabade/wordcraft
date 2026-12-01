import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReloadOnFocus } from '@/src/components/ui/useReloadOnFocus';
import { useToday } from '@/src/stores/today';
import { useTheme } from '@/src/theme';

export default function RevisionScreen(): React.JSX.Element {
  const { colors, fonts, type } = useTheme();
  const insets = useSafeAreaInsets();
  const { dueCount, load } = useToday();
  useReloadOnFocus(load);

  return (
    <View style={[styles.root, { backgroundColor: colors.ground, paddingTop: insets.top + 24 }]}>
      <Text accessibilityRole="header" style={{ color: colors.ink, fontFamily: fonts.serifMedium, fontSize: type.title }}>
        Revision
      </Text>
      <Text style={{ color: colors.ink, fontFamily: fonts.serif, fontSize: type.definition + 4 }}>
        {dueCount === 0 ? 'Nothing due today' : `${dueCount} ${dueCount === 1 ? 'word' : 'words'} due`}
      </Text>
      {dueCount > 0 ? (
        <Pressable accessibilityRole="button" onPress={() => router.push('/review/session')} style={[styles.primary, { backgroundColor: colors.ink }]}>
          <Text style={{ color: colors.onInk, fontFamily: fonts.sansSemiBold, fontSize: type.body + 2 }}>Start</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24, gap: 16 },
  primary: { minHeight: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
});
