import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Shine } from './shine';
import { glass, useTheme } from './theme';

const orbs = [
  { size: 220, top: -90, left: -60, dx: 60, dy: 30, duration: 7000 },
  { size: 180, top: 40, left: 160, dx: -70, dy: 40, duration: 9000 },
  { size: 200, top: 150, left: -20, dx: 80, dy: -30, duration: 11000 },
];

function Orb({
  color,
  drift,
  ...orb
}: (typeof orbs)[number] & { color: string; drift: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: orb.dx * drift.value }, { translateY: orb.dy * drift.value }],
  }));
  return (
    <Animated.View
      style={[
        styles.orb,
        {
          width: orb.size,
          height: orb.size,
          top: orb.top,
          left: orb.left,
          backgroundImage: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        },
        style,
      ]}
    />
  );
}

export function Glass() {
  const { scheme } = useTheme();
  const tone = glass[scheme];
  const isReduced = useReducedMotion();
  const drift = useSharedValue(0);

  useEffect(() => {
    if (isReduced) return;
    drift.set(withRepeat(withTiming(1, { duration: 6000, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [isReduced, drift]);

  return (
    <View style={styles.fill} pointerEvents="none">
      <View
        style={[
          styles.fill,
          { backgroundImage: `linear-gradient(135deg, ${tone.from} 0%, ${tone.via} 50%, ${tone.to} 100%)` },
        ]}
      />
      {orbs.map((orb, index) => (
        <Orb key={orb.duration} {...orb} color={tone.glow[index] ?? tone.sheen} drift={drift} />
      ))}
      <View
        style={[
          styles.fill,
          { backgroundImage: `linear-gradient(180deg, ${tone.sheen} 0%, transparent 45%)` },
        ]}
      />
      <Shine color={tone.sheen} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: {
    ...StyleSheet.absoluteFill,
  },
  orb: {
    position: 'absolute',
    borderRadius: 999,
  },
});
