import { useState } from 'react';

import type { DokaPose } from '@/ui';

import { AuthScreen, AuthSwitch } from './layout';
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

export function Auth({ start }: { start: Mode }) {
  const [mode, setMode] = useState(start);
  const [isPeeking, setPeeking] = useState(false);
  const text = copy[mode];
  const Fields = mode === 'sign-in' ? SignInFields : SignUpFields;

  const toggle = () => {
    setPeeking(false);
    setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in');
  };

  return (
    <AuthScreen
      title={text.title}
      subtitle={text.subtitle}
      pose={isPeeking ? 'shy' : text.pose}
      footer={<AuthSwitch question={text.question} action={text.action} onPress={toggle} />}
    >
      <Fields key={mode} onPeek={setPeeking} />
    </AuthScreen>
  );
}
