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

import { Doka } from './doka';
import { Text } from './text';
import { radius, space, useTheme } from './theme';

type Props = {
  title: string;
  steps: string[];
  label: string;
  isLooping?: boolean;
};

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

export function Loader({ title, steps, label, isLooping }: Props) {
  const { colors } = useTheme();
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(
      () =>
        setStep((current) =>
          isLooping ? (current + 1) % steps.length : Math.min(current + 1, steps.length - 1),
        ),
      isLooping ? 1200 : 450,
    );
    return () => clearInterval(timer);
  }, [isLooping, steps.length]);

  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      exiting={FadeOut.duration(200)}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={[StyleSheet.absoluteFill, styles.screen, { backgroundColor: colors.primarySoft }]}
    >
      <View style={styles.stage}>
        <Doka pose="run" size={180} hasPack />
        <Path />
      </View>
      <Text variant="title">{title}</Text>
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
