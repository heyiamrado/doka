import { z } from 'zod';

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

export const currency = z.string().regex(/^[A-Z]{3}$/, 'ISO 4217 code like USD');

export const username = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'At least 3 characters')
  .max(20, 'At most 20 characters')
  .regex(/^[a-z0-9._]+$/, 'Only letters, numbers, dot and underscore')
  .regex(/^[a-z0-9].*[a-z0-9]$/, 'Start and end with a letter or number')
  .refine((value) => !/[._]{2}/.test(value), 'No two dots or underscores in a row')
  .refine((value) => !reserved.has(value), 'This username is reserved');

export const updateMe = z
  .object({
    name: z.string().trim().min(1).max(60),
    homeCurrency: currency,
    username,
  })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Nothing to update');

export const usernameParams = z.object({ username: z.string().max(40) }).strict();

export type UpdateMe = z.infer<typeof updateMe>;
