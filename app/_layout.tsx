import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import {
  Newsreader_400Regular,
  Newsreader_400Regular_Italic,
  Newsreader_500Medium,
} from '@expo-google-fonts/newsreader';
import { useFonts } from 'expo-font';
import { reloadAppAsync } from 'expo';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useEffect, useState } from 'react';
import { ErrorScreen } from '@/src/components/ui/ErrorScreen';
import { allWords, contentVersion } from '@/src/content';
import { getDb } from '@/src/db/client';
import { migrate } from '@/src/db/migrate';
import { migrations } from '@/src/db/migrations';
import { setSetting } from '@/src/db/repos/settings';
import { useTheme } from '@/src/theme';

SplashScreen.preventAutoHideAsync();

type Status = { kind: 'ready' } | { kind: 'error'; step: string; message: string };

function init(): Status {
  let step = 'Opening the database';
  try {
    const db = getDb();
    step = 'Updating the database';
    migrate(db, migrations);
    step = 'Loading lessons';
    if (allWords().length === 0) throw new Error('The word bank is empty.');
    setSetting('contentVersion', contentVersion);
    return { kind: 'ready' };
  } catch (e) {
    return { kind: 'error', step, message: e instanceof Error ? e.message : String(e) };
  }
}

export default function RootLayout(): React.JSX.Element | null {
  const { colors, isDark } = useTheme();
  const [fontsLoaded, fontError] = useFonts({
    Newsreader_400Regular,
    Newsreader_400Regular_Italic,
    Newsreader_500Medium,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  // init is synchronous (expo-sqlite sync API), so it runs during the first render.
  const [status, setStatus] = useState<Status>(init);
  const retry = useCallback(() => setStatus(init()), []);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.ground);
  }, [colors.ground]);

  const failed = status.kind === 'error' || fontError != null;
  const ready = status.kind === 'ready' && fontsLoaded;

  useEffect(() => {
    if (ready || failed) SplashScreen.hideAsync();
  }, [ready, failed]);

  if (status.kind === 'error') {
    return <ErrorScreen title={status.step} message={status.message} onRetry={retry} />;
  }
  if (fontError) {
    // Retry needs a fresh mount of useFonts; reloading the JS bundle is the simplest way.
    return <ErrorScreen title="Loading fonts" message={fontError.message} onRetry={() => reloadAppAsync()} />;
  }
  if (!ready) return null;

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.ground } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="lesson/[wordId]" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="journal/edit" options={{ presentation: 'modal' }} />
        <Stack.Screen name="review/session" options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
      </Stack>
    </>
  );
}
