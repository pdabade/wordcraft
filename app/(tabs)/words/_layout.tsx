import { Stack } from 'expo-router';
import { useTheme } from '@/src/theme';

export default function Layout(): React.JSX.Element {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.ground } }}>
      <Stack.Screen
        name="[wordId]"
        options={{
          headerShown: true,
          title: '',
          headerBackTitle: 'My Words',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.ground },
          headerTintColor: colors.accent,
        }}
      />
    </Stack>
  );
}
