import * as Haptics from 'expo-haptics';
import { type ComponentRef, useEffect, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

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
  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const spots = useRef<Partial<Record<PlaceCategory, number>>>({});
  useEffect(() => {
    const x = value ? spots.current[value] : undefined;
    if (x !== undefined) list.current?.scrollTo({ x: Math.max(0, x - space.xl), animated: true });
  }, [value]);
  const pick = (kind: PlaceCategory) => {
    Haptics.selectionAsync();
    onChange(kind);
  };
  return (
    <ScrollView
      ref={list}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.row}
    >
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
            onLayout={({ nativeEvent }) => {
              spots.current[kind] = nativeEvent.layout.x;
              if (kind === value) list.current?.scrollTo({ x: Math.max(0, nativeEvent.layout.x - space.xl) });
            }}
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
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: space.sm,
    paddingVertical: space.xs,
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
