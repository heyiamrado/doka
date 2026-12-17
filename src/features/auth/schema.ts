import { z } from 'zod';

export const signInSchema = z.object({
  email: z.email('Enter a valid email.'),
  password: z.string().min(1, 'Enter your password.'),
});

export const signUpSchema = signInSchema.extend({
  name: z.string().trim().min(1, 'Tell us your name.').max(60, 'Keep it under 60 characters.'),
  password: z.string().min(8, 'At least 8 characters.').max(128, 'At most 128 characters.'),
});

const reserved = new Set([
  'admin',
  'administrator',
  'api',
  'doka',
  'help',
  'me',
  'moderator',
  'null',
  'root',
  'support',
  'system',
  'tripwithdoka',
  'undefined',
]);

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'At least 3 characters.')
  .max(20, 'At most 20 characters.')
  .regex(/^[a-z0-9._]+$/, 'Only letters, numbers, dot and underscore.')
  .regex(/^[a-z0-9].*[a-z0-9]$/, 'Start and end with a letter or number.')
  .refine((value) => !/[._]{2}/.test(value), 'No two dots or underscores in a row.')
  .refine((value) => !reserved.has(value), 'This username is reserved.');

export type SignInForm = z.infer<typeof signInSchema>;
export type SignUpForm = z.infer<typeof signUpSchema>;
