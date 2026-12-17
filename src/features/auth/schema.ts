import { z } from 'zod';

export const signInSchema = z.object({
  email: z.email('Enter a valid email.'),
  password: z.string().min(1, 'Enter your password.'),
});

export const signUpSchema = signInSchema.extend({
  name: z.string().trim().min(1, 'Tell us your name.').max(60, 'Keep it under 60 characters.'),
  password: z.string().min(8, 'At least 8 characters.').max(128, 'At most 128 characters.'),
});

export type SignInForm = z.infer<typeof signInSchema>;
export type SignUpForm = z.infer<typeof signUpSchema>;
