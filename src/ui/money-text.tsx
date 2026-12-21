import { StyleSheet, type TextProps } from 'react-native';

import { formatMoney, spokenMoney } from '@/domain/money';

import { Text, type TextTone } from './text';
import type { TextVariant } from './theme';

type Props = Omit<TextProps, 'children'> & {
  amount: number;
  currency: string;
  variant?: TextVariant;
  tone?: TextTone;
  compact?: boolean;
  signed?: boolean;
};

const signTone = (amount: number): TextTone => (amount > 0 ? 'success' : amount < 0 ? 'danger' : 'muted');

export function MoneyText({ amount, currency, compact, signed, tone, style, ...props }: Props) {
  return (
    <Text
      tone={tone ?? (signed ? signTone(amount) : 'default')}
      style={[styles.digits, style]}
      accessibilityLabel={spokenMoney(amount, currency, signed)}
      {...props}
    >
      {formatMoney(amount, currency, { compact, signed })}
    </Text>
  );
}

const styles = StyleSheet.create({
  digits: {
    fontVariant: ['tabular-nums'],
  },
});
