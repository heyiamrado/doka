import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { Doka, Text, radius, space, useTheme } from '@/ui';

const steps = ['Packing the backpack…', 'Unfolding the map…', 'Counting the coins…', 'Ready to go!'];
const dash = 28;
const gap = 18;

function Path() {
  const { colors } = useTheme();
  const shift = useSharedValue(0);
  useEffect(() => {
    shift.set(
      withRepeat(
        withTiming(-(dash + gap), {
          duration: 260,
          easing: Easing.linear,
          reduceMotion: ReduceMotion.System,
        }),
        -1,
      ),
    );
  }, [shift]);
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: shift.value }] }));
  return (
    <View style={styles.path}>
      <Animated.View style={[styles.dashes, move]}>
        {Array.from({ length: 10 }, (_, index) => (
          <View key={index} style={[styles.dash, { backgroundColor: colors.sky }]} />
        ))}
      </Animated.View>
    </View>
  );
}

export function Preparing() {
  const { colors } = useTheme();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setStep((current) => Math.min(current + 1, steps.length - 1)), 450);
    return () => clearInterval(timer);
  }, []);

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      accessibilityRole="progressbar"
      accessibilityLabel="Doka is preparing your trips"
      style={[StyleSheet.absoluteFill, styles.screen, { backgroundColor: colors.primarySoft }]}
    >
      <View style={styles.stage}>
        <Doka pose="run" size={180} hasPack />
        <Path />
      </View>
      <Text variant="title">Doka is preparing</Text>
      <Animated.View key={step} entering={FadeIn.duration(180)}>
        <Text variant="callout" tone="muted">
          {steps[step]}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  stage: {
    alignItems: 'center',
    marginBottom: space.lg,
  },
  path: {
    width: 220,
    height: 8,
    marginTop: -space.md,
    overflow: 'hidden',
    borderRadius: radius.pill,
  },
  dashes: {
    flexDirection: 'row',
    gap,
  },
  dash: {
    width: dash,
    height: 8,
    borderRadius: radius.pill,
  },
});
