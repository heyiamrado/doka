import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { signInSchema, useSignIn, type SignInForm } from '@/features/auth';
import { FormField } from '@/screens/form-field';
import { Button, Screen, Text } from '@/ui';

export default function SignInScreen() {
  const signIn = useSignIn();
  const { control, handleSubmit } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: '', password: '' },
  });
  const submit = handleSubmit((form) => signIn.mutate(form));

  return (
    <Screen>
      <Text tone="muted">Any email works for now. Your trips stay on this phone until sync arrives.</Text>
      <FormField
        control={control}
        name="email"
        label="Email"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <FormField
        control={control}
        name="password"
        label="Password"
        secureTextEntry
        autoComplete="password"
        textContentType="password"
        onSubmitEditing={() => submit()}
      />
      {signIn.error ? <Text tone="danger">{signIn.error.message}</Text> : null}
      <Button title="Sign in" size="lg" loading={signIn.isPending} onPress={submit} />
    </Screen>
  );
}
