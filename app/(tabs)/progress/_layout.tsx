import { Stack } from 'expo-router';
import { useTheme } from '@/src/theme';

export default function Layout(): React.JSX.Element {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.ground } }}>
      <Stack.Screen
        name="weeks"
        options={{
          headerShown: true,
          title: '',
          headerBackTitle: 'Progress',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.ground },
          headerTintColor: colors.accent,
        }}
      />
    </Stack>
  );
}
