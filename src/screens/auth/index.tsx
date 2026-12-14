import { useState } from 'react';
import { useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useIsEntering } from '@/features/auth';
import { Doka, type DokaPose } from '@/ui';

import { AuthScreen, AuthSwitch } from './layout';
import { Preparing } from './preparing';
import { SignInFields } from './sign-in-fields';
import { SignUpFields } from './sign-up-fields';

type Mode = 'sign-in' | 'sign-up';

const copy: Record<
  Mode,
  { title: string; subtitle: string; pose: DokaPose; question: string; action: string }
> = {
  'sign-in': {
    title: 'Welcome back!',
    subtitle: 'Doka kept your trips safe. Sign in to pick up where you left off.',
    pose: 'hello',
    question: 'New here?',
    action: 'Create an account',
  },
  'sign-up': {
    title: 'Let’s get you packed',
    subtitle: 'Create an account and Doka will tag along on every trip.',
    pose: 'explore',
    question: 'Already have an account?',
    action: 'Sign in',
  },
};

const runOut = { duration: 380, easing: Easing.in(Easing.quad) };
const runIn = { duration: 520, easing: Easing.out(Easing.back(1.4)) };

export function Auth({ start }: { start: Mode }) {
  const [mode, setMode] = useState(start);
  const [isPeeking, setPeeking] = useState(false);
  const [isRunning, setRunning] = useState(false);
  const [heading, setHeading] = useState(-1);
  const { width } = useWindowDimensions();
  const isReduced = useReducedMotion();
  const isEntering = useIsEntering();
  const x = useSharedValue(0);
  const text = copy[mode];
  const next: Mode = mode === 'sign-in' ? 'sign-up' : 'sign-in';
  const Fields = mode === 'sign-in' ? SignInFields : SignUpFields;

  const run = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { rotate: `${x.value === 0 ? 0 : heading * 8}deg` }],
  }));

  const toggle = () => {
    if (isRunning) return;
    setPeeking(false);
    if (isReduced) return setMode(next);
    const direction = next === 'sign-up' ? -1 : 1;
    setHeading(direction);
    setRunning(true);
    x.set(
      withSequence(
        withTiming(direction * width, runOut, (finished) => {
          if (finished) scheduleOnRN(setMode, next);
        }),
        withTiming(-direction * width, { duration: 0 }),
        withTiming(0, runIn, (finished) => {
          if (finished) scheduleOnRN(setRunning, false);
        }),
      ),
    );
  };

  const pose = isRunning ? 'run' : isPeeking ? 'shy' : text.pose;

  return (
    <>
      <AuthScreen
        title={text.title}
        subtitle={text.subtitle}
        mascot={
          <Animated.View style={run}>
            <Doka
              pose={pose}
              size={140}
              facing={isRunning && heading > 0 ? 'right' : 'left'}
              hasPack={mode === 'sign-in'}
            />
          </Animated.View>
        }
        footer={<AuthSwitch question={text.question} action={text.action} onPress={toggle} />}
      >
        <Fields key={mode} onPeek={setPeeking} />
      </AuthScreen>
      {isEntering ? <Preparing /> : null}
    </>
  );
}
