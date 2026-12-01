import { useColorScheme } from 'react-native';
import { dark, fonts, light, type, type Colors } from './tokens';

export interface Theme {
  colors: Colors;
  fonts: typeof fonts;
  type: typeof type;
  isDark: boolean;
}

export function useTheme(): Theme {
  const isDark = useColorScheme() === 'dark';
  return { colors: isDark ? dark : light, fonts, type, isDark };
}

export { dark, fonts, light, type };
export type { Colors };
