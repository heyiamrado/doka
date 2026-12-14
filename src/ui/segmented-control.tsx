import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from './text';
import { radius, shadow, space, useTheme } from './theme';

type Option<T> = { value: T; label: string };

type Props<T> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T>({ options, value, onChange }: Props<T>) {
  const { colors } = useTheme();
  const select = (next: T) => {
    if (next === value) return;
    Haptics.selectionAsync();
    onChange(next);
  };
  return (
    <View accessibilityRole="tablist" style={[styles.track, { backgroundColor: colors.fill }]}>
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <Pressable
            key={String(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            onPress={() => select(option.value)}
            style={[
              styles.segment,
              isActive && { backgroundColor: colors.surface, boxShadow: shadow.raised },
            ]}
          >
            <Text
              variant="callout"
              tone={isActive ? 'primary' : 'muted'}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={styles.label}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: space.xs,
    borderRadius: radius.pill,
  },
  segment: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    paddingHorizontal: space.xs,
  },
  label: {
    fontWeight: '600',
  },
});
