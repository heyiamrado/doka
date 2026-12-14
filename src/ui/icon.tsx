import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { useTheme } from './theme';

export type IconName = SymbolViewProps['name'];

type Props = {
  name: IconName;
  size?: number;
  color?: string;
};

export function Icon({ name, size = 22, color }: Props) {
  const { colors } = useTheme();
  return <SymbolView name={name} size={size} tintColor={color ?? colors.text} />;
}
