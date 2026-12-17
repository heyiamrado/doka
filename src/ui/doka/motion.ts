import { useEffect } from 'react';
import {
  Easing,
  ReduceMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

const reduceMotion = ReduceMotion.System;
const active = 8000;

const times = (period: number) => Math.max(2, Math.round(active / period / 2) * 2);

export function useLoop(duration: number, bounce = true) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, { duration, easing: Easing.inOut(Easing.sin), reduceMotion }),
      bounce ? times(duration) : Math.ceil(active / duration),
      bounce,
    );
  }, [progress, duration, bounce]);
  return progress;
}

export function useBlink() {
  const open = useSharedValue(1);
  useEffect(() => {
    open.value = withRepeat(
      withSequence(
        withDelay(2800, withTiming(0.1, { duration: 90, reduceMotion })),
        withTiming(1, { duration: 120, reduceMotion }),
      ),
      3,
    );
  }, [open]);
  return open;
}

export function useHop() {
  const height = useSharedValue(0);
  useEffect(() => {
    height.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 260, easing: Easing.out(Easing.quad), reduceMotion }),
        withTiming(0, { duration: 260, easing: Easing.in(Easing.quad), reduceMotion }),
        withDelay(500, withTiming(0, { duration: 0, reduceMotion })),
      ),
      Math.ceil(active / 1020),
    );
  }, [height]);
  return height;
}

export function usePop(trigger: string) {
  const squash = useSharedValue(0);
  useEffect(() => {
    squash.value = withSequence(
      withTiming(1, { duration: 90, easing: Easing.out(Easing.quad), reduceMotion }),
      withSpring(0, { damping: 13, stiffness: 240, reduceMotion }),
    );
  }, [squash, trigger]);
  return squash;
}
