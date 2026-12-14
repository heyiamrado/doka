import { Fragment, useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  FadeOutUp,
  ZoomIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { FullWindowOverlay } from 'react-native-screens';

import { Doka } from './doka';
import { Text } from './text';
import { radius, shadow, space, useTheme } from './theme';

const phrases = ['Doka is on it', 'Packing your plan', 'Flying it over', 'Almost there'];
const dash = 28;

function Road() {
  const { colors } = useTheme();
  const isReduced = useReducedMotion();
  const shift = useSharedValue(0);

  useEffect(() => {
    if (!isReduced) shift.set(withRepeat(withTiming(1, { duration: 360, easing: Easing.linear }), -1));
  }, [isReduced, shift]);

  const move = useAnimatedStyle(() => ({ transform: [{ translateX: (shift.get() - 1) * dash }] }));

  return (
    <View style={[styles.road, { backgroundColor: colors.primarySoft }]}>
      <Animated.View style={[styles.dashes, move]}>
        {Array.from({ length: 10 }, (_, index) => (
          <View key={index} style={[styles.dash, { backgroundColor: colors.primary }]} />
        ))}
      </Animated.View>
    </View>
  );
}

function Dot({ index }: { index: number }) {
  const { colors } = useTheme();
  const isReduced = useReducedMotion();
  const lift = useSharedValue(0);

  useEffect(() => {
    if (isReduced) return;
    lift.set(
      withDelay(
        index * 140,
        withRepeat(withSequence(withTiming(1, { duration: 280 }), withTiming(0, { duration: 280 })), -1),
      ),
    );
  }, [index, isReduced, lift]);

  const hop = useAnimatedStyle(() => ({
    opacity: 0.35 + lift.get() * 0.65,
    transform: [{ translateY: -lift.get() * 4 }],
  }));

  return <Animated.View style={[styles.dot, { backgroundColor: colors.primary }, hop]} />;
}

function Card({ label }: { label?: string }) {
  const { colors } = useTheme();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setStep((value) => (value + 1) % phrases.length), 1400);
    return () => clearInterval(timer);
  }, []);

  const text = label ?? phrases[step];

  return (
    <Animated.View
      entering={ZoomIn.springify().damping(14)}
      style={[styles.card, { backgroundColor: colors.surface, boxShadow: shadow.sheet }]}
    >
      <View style={styles.stage}>
        <Doka pose="run" size={96} hasPack />
        <Road />
      </View>
      <View style={styles.line}>
        <Animated.View key={text} entering={FadeInDown.duration(220)} exiting={FadeOutUp.duration(160)}>
          <Text variant="headline">{text}</Text>
        </Animated.View>
        <View style={styles.dots}>
          {[0, 1, 2].map((index) => (
            <Dot key={index} index={index} />
          ))}
        </View>
      </View>
    </Animated.View>
  );
}

export function Busy({ isBusy, label }: { isBusy: boolean; label?: string }) {
  if (!isBusy) return null;
  const Layer = Platform.OS === 'ios' ? FullWindowOverlay : Fragment;
  return (
    <Layer>
      <Animated.View
        entering={FadeIn.duration(160)}
        exiting={FadeOut.duration(200)}
        style={styles.backdrop}
        accessibilityRole="progressbar"
        accessibilityLabel={label ?? 'Saving'}
        accessibilityLiveRegion="polite"
      >
        <Card label={label} />
      </Animated.View>
    </Layer>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.32)',
  },
  card: {
    width: 240,
    alignItems: 'center',
    gap: space.md,
    paddingTop: space.lg,
    paddingBottom: space.lg,
    paddingHorizontal: space.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
  },
  stage: {
    alignItems: 'center',
  },
  road: {
    width: 168,
    height: 6,
    marginTop: -space.xs,
    borderRadius: 3,
    overflow: 'hidden',
  },
  dashes: {
    flexDirection: 'row',
    gap: dash / 2,
    paddingTop: 2,
  },
  dash: {
    width: dash / 2,
    height: 2,
    borderRadius: 1,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 28,
    overflow: 'hidden',
  },
  dots: {
    flexDirection: 'row',
    gap: 4,
    paddingTop: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
