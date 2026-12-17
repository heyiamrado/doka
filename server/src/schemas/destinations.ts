import { z } from 'zod';

export const destinationQuery = z
  .object({
    q: z.string().trim().min(1).max(80).optional(),
    country: z
      .string()
      .regex(/^[A-Z]{2}$/)
      .optional(),
    province: z
      .string()
      .regex(/^[A-Z]{2}-[A-Za-z0-9]{1,6}$/)
      .optional(),
  })
  .strict()
  .refine((input) => [input.q, input.country, input.province].filter(Boolean).length === 1, {
    message: 'Send one of q, country or province',
  });

export type DestinationQuery = z.infer<typeof destinationQuery>;
