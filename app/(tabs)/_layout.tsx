import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import { useTheme } from '@/src/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: 'index', title: 'Today', icon: 'sunny-outline' },
  { name: 'revision', title: 'Revision', icon: 'repeat-outline' },
  { name: 'words', title: 'My Words', icon: 'book-outline' },
  { name: 'progress', title: 'Progress', icon: 'stats-chart-outline' },
];

export default function TabsLayout(): React.JSX.Element {
  const { colors, fonts } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.ground },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily: fonts.sansMedium },
        tabBarStyle: { backgroundColor: colors.ground, borderTopColor: colors.hairline, elevation: 0, shadowOpacity: 0 },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name={t.icon} color={focused ? colors.accent : colors.muted} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
