import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { signUpSchema, useSignUp, type SignUpForm } from '@/features/auth';
import { Button } from '@/ui';

import { FormField } from './form-field';
import { AuthError } from './layout';

export function SignUpFields({ onPeek }: { onPeek: (isPeeking: boolean) => void }) {
  const signUp = useSignUp();
  const { control, handleSubmit } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '' },
  });
  const submit = handleSubmit((form) => signUp.mutate(form));

  return (
    <>
      <FormField
        control={control}
        name="name"
        label="Name"
        icon={{ ios: 'person', android: 'person' }}
        placeholder="What should friends call you?"
        autoComplete="name"
        textContentType="name"
        returnKeyType="next"
      />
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
        placeholder="Make it a good one"
        hint="At least 6 characters."
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        returnKeyType="go"
        onFocus={() => onPeek(true)}
        onBlur={() => onPeek(false)}
        onSubmitEditing={() => submit()}
      />
      <AuthError message={signUp.error?.message} />
      <Button title="Create account" size="lg" loading={signUp.isPending} onPress={submit} />
    </>
  );
}
