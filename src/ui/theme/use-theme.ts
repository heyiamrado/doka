import { useColorScheme } from 'react-native';

import { palette } from './tokens';

export function useTheme() {
  const scheme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return { colors: palette[scheme], scheme } as const;
}
