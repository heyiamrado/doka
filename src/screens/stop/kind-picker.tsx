import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import type { PlaceCategory } from '@/features/planning';
import { radius, space, Text, useTheme } from '@/ui';

import { categories } from './category';
import { PlaceIcon } from './place-icon';

type Props = {
  value?: PlaceCategory;
  onChange: (value: PlaceCategory) => void;
};

const kinds = Object.keys(categories) as PlaceCategory[];

export function KindPicker({ value, onChange }: Props) {
  const { colors } = useTheme();
  const pick = (kind: PlaceCategory) => {
    Haptics.selectionAsync();
    onChange(kind);
  };
  return (
    <View style={styles.grid}>
      {kinds.map((kind) => {
        const { label, tint } = categories[kind];
        const isOn = kind === value;
        return (
          <Pressable
            key={kind}
            accessibilityRole="button"
            accessibilityState={{ selected: isOn }}
            accessibilityLabel={label}
            onPress={() => pick(kind)}
            hitSlop={4}
            style={({ pressed }) => [
              styles.chip,
              {
                backgroundColor: isOn ? tint : colors.surface,
                borderColor: isOn ? tint : colors.border,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <PlaceIcon category={kind} size={16} color={isOn ? '#ffffff' : tint} />
            <Text variant="callout" style={{ color: isOn ? '#ffffff' : colors.text }}>
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    minHeight: 34,
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
