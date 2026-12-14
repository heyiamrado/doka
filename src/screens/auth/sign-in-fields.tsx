import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { signInSchema, useSignIn, type SignInForm } from '@/features/auth';
import { Button } from '@/ui';

import { FormField } from './form-field';
import { AuthError } from './layout';

export function SignInFields({ onPeek }: { onPeek: (isPeeking: boolean) => void }) {
  const signIn = useSignIn();
  const { control, handleSubmit } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });
  const submit = handleSubmit((form) => signIn.mutate(form));

  return (
    <>
      <FormField
        control={control}
        name="email"
        label="Email"
        icon={{ ios: 'envelope', android: 'mail' }}
        placeholder="you@example.com"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        returnKeyType="next"
      />
      <FormField
        control={control}
        name="password"
        label="Password"
        icon={{ ios: 'lock', android: 'lock' }}
        placeholder="Your password"
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onFocus={() => onPeek(true)}
        onBlur={() => onPeek(false)}
        onSubmitEditing={() => submit()}
      />
      <AuthError message={signIn.error?.message} />
      <Button title="Sign in" size="lg" loading={signIn.isPending} onPress={submit} />
    </>
  );
}
