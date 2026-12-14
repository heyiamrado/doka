import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

type Props = {
  color: string;
  width?: number;
  pause?: number;
};

export function Shine({ color, width = 90, pause = 3200 }: Props) {
  const isReduced = useReducedMotion();
  const shine = useSharedValue(0);
  const size = useSharedValue(0);

  useEffect(() => {
    if (isReduced) return;
    shine.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.cubic) }),
          withDelay(pause, withTiming(0, { duration: 0 })),
        ),
        -1,
      ),
    );
  }, [isReduced, shine, pause]);

  const sweep = useAnimatedStyle(() => ({
    opacity: isReduced ? 0 : 1,
    transform: [{ translateX: -width * 2 + shine.value * (size.value + width * 4) }, { rotate: '20deg' }],
  }));

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
      onLayout={(event) => size.set(event.nativeEvent.layout.width)}
    >
      <Animated.View
        style={[
          styles.band,
          {
            width,
            backgroundImage: `linear-gradient(90deg, transparent 0%, ${color} 50%, transparent 100%)`,
          },
          sweep,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    position: 'absolute',
    top: -60,
    bottom: -60,
    left: 0,
  },
});
