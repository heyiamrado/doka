import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { signUpSchema, useSignUp, type SignUpForm } from '@/features/auth';
import { FormField } from '@/screens/form-field';
import { Button, Screen, Text } from '@/ui';

export default function SignUpScreen() {
  const signUp = useSignUp();
  const { control, handleSubmit } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '' },
  });
  const submit = handleSubmit((form) => signUp.mutate(form));

  return (
    <Screen>
      <FormField control={control} name="name" label="Name" autoComplete="name" textContentType="name" />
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
        autoComplete="new-password"
        textContentType="newPassword"
        onSubmitEditing={() => submit()}
      />
      {signUp.error ? <Text tone="danger">{signUp.error.message}</Text> : null}
      <Button title="Create account" size="lg" loading={signUp.isPending} onPress={submit} />
    </Screen>
  );
}
