import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '../theme';

export function Here() {
  const { colors } = useTheme();
  const isReduced = useReducedMotion();
  const pulse = useSharedValue(0);

  useEffect(() => {
    if (!isReduced)
      pulse.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.quad) }), -1));
  }, [isReduced, pulse]);

  const ring = useAnimatedStyle(() => ({
    opacity: 0.5 * (1 - pulse.get()),
    transform: [{ scale: 0.6 + pulse.get() * 1.4 }],
  }));

  return (
    <View style={styles.box} accessibilityLabel="You are here">
      <Animated.View style={[styles.ring, { backgroundColor: colors.primary }, ring]} />
      <View style={[styles.halo, { backgroundColor: colors.primarySoft }]} />
      <View style={[styles.dot, { backgroundColor: colors.primary, borderColor: '#ffffff' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  halo: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    opacity: 0.9,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    boxShadow: '0 2px 6px rgba(0, 0, 0, 0.35)',
  },
});
