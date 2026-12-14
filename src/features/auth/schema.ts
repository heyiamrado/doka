import { z } from 'zod';

export const signInSchema = z.object({
  email: z.email('Enter a valid email.'),
  password: z.string().min(6, 'At least 6 characters.'),
});

export const signUpSchema = signInSchema.extend({
  name: z.string().trim().min(1, 'Tell us your name.'),
});

export type SignInForm = z.infer<typeof signInSchema>;
export type SignUpForm = z.infer<typeof signUpSchema>;
