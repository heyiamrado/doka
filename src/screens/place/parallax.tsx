import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';

export const heroHeight = 420;

export function Parallax({ scroll, children }: { scroll: SharedValue<number>; children: ReactNode }) {
  const hero = useAnimatedStyle(() => {
    const y = scroll.get();
    return {
      transform: [
        { translateY: interpolate(y, [-heroHeight, 0, heroHeight], [heroHeight / 2, 0, -heroHeight * 0.5]) },
        { scale: interpolate(y, [-heroHeight, 0], [2, 1], Extrapolation.CLAMP) },
      ],
    };
  });

  return (
    <Animated.View style={[styles.hero, hero]} pointerEvents="none">
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hero: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: heroHeight,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
});
