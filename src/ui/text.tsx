import { Text as NativeText, type TextProps } from 'react-native';

import { type Colors, type TextVariant, type, useTheme } from './theme';

export type TextTone = 'default' | 'muted' | 'primary' | 'onPrimary' | 'success' | 'warning' | 'danger';

const toneColor: Record<TextTone, keyof Colors> = {
  default: 'text',
  muted: 'textMuted',
  primary: 'primary',
  onPrimary: 'onPrimary',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
};

type Props = TextProps & {
  variant?: TextVariant;
  tone?: TextTone;
};

export function Text({ variant = 'body', tone = 'default', style, ...props }: Props) {
  const { colors } = useTheme();
  return <NativeText style={[type[variant], { color: colors[toneColor[tone]] }, style]} {...props} />;
}
