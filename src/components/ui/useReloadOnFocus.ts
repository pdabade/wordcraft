import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { AppState } from 'react-native';

/** Reloads when the screen gains focus or the app returns to the foreground, so a new day shows up. */
export function useReloadOnFocus(load: () => void): void {
  useFocusEffect(useCallback(() => load(), [load]));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => s === 'active' && load());
    return () => sub.remove();
  }, [load]);
}
