import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { decimalMark, type Key } from '@/domain/amount-entry';

import { Icon } from './icon';
import { Text } from './text';
import { radius, space, useTheme } from './theme';

const rows: Key[][] = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'back'],
];

type Props = {
  onKey: (key: Key) => void;
  onClear: () => void;
  hasDecimals: boolean;
};

export function Keypad({ onKey, onClear, hasDecimals }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.pad}>
      {rows.map((row) => (
        <View key={row.join()} style={styles.row}>
          {row.map((key) => {
            const isHidden = key === '.' && !hasDecimals;
            const label = key === 'back' ? 'Delete' : key === '.' ? 'Decimal point' : key;
            return (
              <Pressable
                key={key}
                accessibilityRole="keyboardkey"
                accessibilityLabel={label}
                accessibilityHint={key === 'back' ? 'Long press to clear' : undefined}
                accessibilityElementsHidden={isHidden}
                importantForAccessibility={isHidden ? 'no-hide-descendants' : 'auto'}
                disabled={isHidden}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  onKey(key);
                }}
                onLongPress={key === 'back' ? onClear : undefined}
                style={({ pressed }) => [
                  styles.key,
                  { backgroundColor: pressed ? colors.primarySoft : colors.fill, opacity: isHidden ? 0 : 1 },
                ]}
              >
                {key === 'back' ? (
                  <Icon name={{ ios: 'delete.left', android: 'backspace' }} size={26} color={colors.text} />
                ) : (
                  <Text variant="title">{key === '.' ? decimalMark : key}</Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: {
    gap: space.sm,
  },
  row: {
    flexDirection: 'row',
    gap: space.sm,
  },
  key: {
    flex: 1,
    height: 60,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
