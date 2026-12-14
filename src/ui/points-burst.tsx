import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Text } from './text';
import { space, useTheme } from './theme';

const sparks = [-70, -35, 0, 35, 70].map((angle, index) => ({ angle, distance: 56 + (index % 2) * 18 }));

function Spark({
  angle,
  distance,
  progress,
}: {
  angle: number;
  distance: number;
  progress: SharedValue<number>;
}) {
  const { colors } = useTheme();
  const style = useAnimatedStyle(() => {
    const radians = ((angle - 90) * Math.PI) / 180;
    return {
      opacity: progress.value < 1 ? progress.value : 2 - progress.value,
      transform: [
        { translateX: Math.cos(radians) * distance * Math.min(progress.value, 1) },
        { translateY: Math.sin(radians) * distance * Math.min(progress.value, 1) },
      ],
    };
  });
  return <Animated.View style={[styles.spark, { backgroundColor: colors.sun }, style]} />;
}

export function PointsBurst({ points }: { points: number }) {
  const { colors } = useTheme();
  const isReduced = useReducedMotion();
  const scale = useSharedValue(isReduced ? 1 : 0.4);
  const burst = useSharedValue(isReduced ? 2 : 0);

  useEffect(() => {
    if (isReduced) return;
    scale.set(withSpring(1, { damping: 9, stiffness: 180 }));
    burst.set(
      withSequence(
        withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) }),
        withDelay(150, withTiming(2, { duration: 450 })),
      ),
    );
  }, [isReduced, scale, burst]);

  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View
      style={styles.wrap}
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Plus ${points} points`}
    >
      {isReduced ? null : sparks.map((spark) => <Spark key={spark.angle} {...spark} progress={burst} />)}
      <Animated.View style={[styles.badge, { backgroundColor: colors.sun }, pop]}>
        <Text variant="display" style={[styles.points, { color: '#1A1300' }]}>
          +{points}
        </Text>
        <Text variant="headline" style={{ color: '#1A1300' }}>
          pts
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: space.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.xs,
    paddingHorizontal: space.xl,
    paddingVertical: space.sm,
    borderRadius: 999,
  },
  points: {
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  spark: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
