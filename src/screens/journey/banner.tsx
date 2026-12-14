import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Text, radius, shadow, space, useTheme } from '@/ui';

export function Banner({ isPaused, label }: { isPaused: boolean; label: string }) {
  const { colors } = useTheme();
  const pulse = useSharedValue(1);

  useEffect(() => {
    pulse.set(
      isPaused
        ? 1
        : withRepeat(withTiming(0.3, { duration: 700, reduceMotion: ReduceMotion.System }), -1, true),
    );
  }, [isPaused, pulse]);

  const dot = useAnimatedStyle(() => ({ opacity: pulse.value }));

  return (
    <View
      accessibilityRole="alert"
      accessibilityLabel={isPaused ? `Paused, ${label}` : `Recording, ${label}`}
      style={[styles.banner, { backgroundColor: colors.surface, boxShadow: shadow.card }]}
    >
      <Animated.View
        style={[styles.dot, { backgroundColor: isPaused ? colors.warning : colors.danger }, dot]}
      />
      <Text variant="callout" style={styles.bold}>
        {isPaused ? 'Paused' : 'Recording'}
      </Text>
      <Text variant="callout" tone="muted">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: space.md,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.sm,
    paddingHorizontal: space.lg,
    borderRadius: radius.pill,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  bold: {
    fontWeight: '700',
  },
});
