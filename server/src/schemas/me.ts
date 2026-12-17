import { z } from 'zod';

export const currency = z.string().regex(/^[A-Z]{3}$/, 'ISO 4217 code like USD');

export const updateMe = z
  .object({
    name: z.string().trim().min(1).max(60),
    homeCurrency: currency,
  })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Nothing to update');

export type UpdateMe = z.infer<typeof updateMe>;
