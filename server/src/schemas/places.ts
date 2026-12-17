import { z } from 'zod';

const session = z.uuid().optional();

export const placeSearch = z
  .object({
    q: z.string().trim().min(2).max(100),
    lat: z.coerce.number().min(-90).max(90).optional(),
    lng: z.coerce.number().min(-180).max(180).optional(),
    countries: z
      .string()
      .regex(/^[A-Z]{2}(,[A-Z]{2}){0,9}$/, 'Country codes like KH,TH')
      .transform((value) => value.split(','))
      .optional(),
    session,
  })
  .strict()
  .refine((value) => (value.lat === undefined) === (value.lng === undefined), 'Send lat and lng together');

export const placeParams = z
  .object({ placeId: z.string().regex(/^[A-Za-z0-9_:+/=-]{10,300}$/, 'Place id') })
  .strict();

export const placeQuery = z.object({ session }).strict();

export type PlaceSearch = z.infer<typeof placeSearch>;
