import { useState } from 'react';
import {
  Easing,
  cancelAnimation,
  useAnimatedReaction,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

export function usePlayer(steps: number, seconds: number, onStep: (index: number) => void) {
  const progress = useSharedValue(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const length = Math.min(Math.max(seconds / 540, 8), 30) * 1000;
  const last = Math.max(steps - 1, 0);

  useAnimatedReaction(
    () => Math.round(progress.value * last),
    (index, previous) => {
      if (index !== previous) scheduleOnRN(onStep, index);
    },
  );

  const run = (from: number, rate: number) => {
    const start = from >= 1 ? 0 : from;
    progress.set(start);
    progress.set(
      withTiming(1, { duration: ((1 - start) * length) / rate, easing: Easing.linear }, (finished) => {
        if (finished) scheduleOnRN(setIsPlaying, false);
      }),
    );
    setIsPlaying(true);
  };

  const pause = () => {
    cancelAnimation(progress);
    setIsPlaying(false);
  };

  return {
    isPlaying,
    speed,
    play: () => run(progress.get(), speed),
    pause,
    seek: (ratio: number) => {
      pause();
      progress.set(ratio);
    },
    changeSpeed: (rate: number) => {
      setSpeed(rate);
      if (isPlaying) run(progress.get(), rate);
    },
  };
}
