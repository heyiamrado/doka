import { useEffect } from 'react';
import type { DimensionValue } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { motion, radius, useTheme } from './theme';

type Props = {
  width?: DimensionValue;
  height?: number;
  round?: boolean;
};

export function Skeleton({ width = '100%', height = 16, round }: Props) {
  const { colors } = useTheme();
  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.45, { duration: motion.slow * 2, reduceMotion: ReduceMotion.System }),
      -1,
      true,
    );
  }, [opacity]);

  const pulse = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return (
    <Animated.View
      accessible={false}
      style={[
        { width, height, backgroundColor: colors.fill, borderRadius: round ? radius.pill : radius.sm },
        pulse,
      ]}
    />
  );
}
