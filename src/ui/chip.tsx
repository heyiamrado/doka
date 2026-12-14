import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from './text';
import { radius, space, useTheme } from './theme';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

export function Chip({ label, selected, onPress }: ChipProps) {
  const { colors } = useTheme();
  const press = () => {
    Haptics.selectionAsync();
    onPress?.();
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={press}
      hitSlop={6}
      style={({ pressed }) => [
        styles.chip,
        { backgroundColor: selected ? colors.primary : colors.fill, opacity: pressed ? 0.75 : 1 },
      ]}
    >
      <Text variant="callout" tone={selected ? 'onPrimary' : 'default'}>
        {label}
      </Text>
    </Pressable>
  );
}

type Option<T> = { value: T; label: string };

type GroupProps<T> = {
  options: Option<T>[];
  selected: T[];
  onChange: (selected: T[]) => void;
  multiple?: boolean;
};

export function ChipGroup<T>({ options, selected, onChange, multiple }: GroupProps<T>) {
  const toggle = (value: T) => {
    const isOn = selected.includes(value);
    if (!multiple) return onChange(isOn ? [] : [value]);
    onChange(isOn ? selected.filter((item) => item !== value) : [...selected, value]);
  };
  return (
    <View style={styles.group}>
      {options.map((option) => (
        <Chip
          key={String(option.value)}
          label={option.label}
          selected={selected.includes(option.value)}
          onPress={() => toggle(option.value)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 36,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
});
