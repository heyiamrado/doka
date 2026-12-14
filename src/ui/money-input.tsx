import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { ReduceMotion, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { entryDisplay, entryValue, fit, press } from '@/domain/amount-entry';
import { currencySymbol, digits, formatMoney, moneyText } from '@/domain/money';

import { Button } from './button';
import { CurrencySheet } from './currency-sheet';
import { Icon } from './icon';
import { Keypad } from './keypad';
import { Text } from './text';
import { motion, radius, space, useTheme } from './theme';

type Props = {
  label: string;
  value: number;
  currency: string;
  onChange: (value: number) => void;
  onCurrencyChange?: (code: string) => void;
  autoOpen?: boolean;
};

function CurrencyPill({ currency, onPress }: { currency: string; onPress?: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Currency ${currency}`}
      accessibilityHint={onPress ? 'Opens the currency list' : undefined}
      disabled={!onPress}
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: colors.primarySoft, opacity: pressed ? 0.7 : 1 },
      ]}
    >
      <Text variant="headline" tone="primary">
        {currency}
      </Text>
      {onPress ? (
        <Icon name={{ ios: 'chevron.down', android: 'expand_more' }} size={14} color={colors.primary} />
      ) : null}
    </Pressable>
  );
}

function Amount({ text, currency }: { text: string; currency: string }) {
  return (
    <Text
      variant="display"
      tone={text === '' ? 'muted' : 'default'}
      numberOfLines={1}
      adjustsFontSizeToFit
      style={styles.amount}
    >
      {currencySymbol(currency)}
      {entryDisplay(text)}
    </Text>
  );
}

export function MoneyInput({ label, value, currency, onChange, onCurrencyChange, autoOpen }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState(value ? moneyText(value, currency) : '');
  const [isKeypad, setKeypad] = useState(!!autoOpen);
  const [isCurrency, setCurrency] = useState(false);

  const update = (next: string, code = currency) => {
    setText(next);
    onChange(entryValue(next, code));
  };
  const changeCurrency = onCurrencyChange
    ? (code: string) => {
        onCurrencyChange(code);
        update(fit(text, code), code);
      }
    : undefined;

  return (
    <View style={[styles.field, { backgroundColor: colors.surface }]}>
      <Text variant="callout" tone="muted">
        {label}
      </Text>
      <View style={styles.line}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}, ${formatMoney(value, currency)}`}
          accessibilityHint="Opens the keypad"
          onPress={() => {
            Haptics.selectionAsync();
            setKeypad(true);
          }}
          style={styles.grow}
        >
          <Amount text={text} currency={currency} />
        </Pressable>
        <CurrencyPill currency={currency} onPress={changeCurrency && (() => setCurrency(true))} />
      </View>

      <Modal visible={isKeypad} transparent animationType="fade" onRequestClose={() => setKeypad(false)}>
        <Pressable
          accessibilityLabel="Close keypad"
          style={[StyleSheet.absoluteFill, styles.backdrop]}
          onPress={() => setKeypad(false)}
        />
        <Animated.View
          entering={SlideInDown.duration(motion.base).reduceMotion(ReduceMotion.System)}
          style={[styles.sheet, { backgroundColor: colors.bg, paddingBottom: insets.bottom + space.lg }]}
        >
          <View style={[styles.grabber, { backgroundColor: colors.border }]} />
          <Text variant="callout" tone="muted">
            {label}
          </Text>
          <View style={styles.line}>
            <View style={styles.grow} accessibilityLiveRegion="polite">
              <Amount text={text} currency={currency} />
            </View>
            <CurrencyPill currency={currency} />
          </View>
          <Keypad
            hasDecimals={digits(currency) > 0}
            onKey={(key) => update(press(text, key, currency))}
            onClear={() => update('')}
          />
          <Button title="Done" onPress={() => setKeypad(false)} />
        </Animated.View>
      </Modal>

      {changeCurrency ? (
        <CurrencySheet
          visible={isCurrency}
          value={currency}
          onSelect={changeCurrency}
          onClose={() => setCurrency(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    padding: space.lg,
    gap: space.xs,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
  amount: {
    fontVariant: ['tabular-nums'],
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
  },
  backdrop: {
    backgroundColor: 'rgba(11, 16, 32, 0.4)',
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: space.lg,
    gap: space.md,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderCurve: 'continuous',
  },
  grabber: {
    alignSelf: 'center',
    width: 36,
    height: 5,
    borderRadius: 3,
  },
});
