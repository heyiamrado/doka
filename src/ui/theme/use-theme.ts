import { useColorScheme } from 'react-native';

import { useAppearance } from '@/lib/appearance';

import { palette } from './tokens';

export function useTheme() {
  const system = useColorScheme();
  const mode = useAppearance((state) => state.mode);
  const scheme = (mode === 'auto' ? system : mode) === 'dark' ? 'dark' : 'light';
  return { colors: palette[scheme], scheme } as const;
}
