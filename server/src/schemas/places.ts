import { z } from 'zod';

import { categories } from '../categories.js';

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

const lat = z.coerce.number().min(-90).max(90);

const lng = z.coerce.number().min(-180).max(180);

export const spot = z.object({ lat, lng }).strict();

export const radii = [150, 500, 1000, 2000] as const;

export const nearbyQuery = z
  .object({
    lat,
    lng,
    radius: z.coerce
      .number()
      .refine((value) => radii.some((radius) => radius === value), 'Use 150, 500, 1000 or 2000')
      .default(150),
  })
  .strict();

export const mapLink = z
  .object({
    lat: lat.optional(),
    lng: lng.optional(),
    url: z
      .string()
      .max(2000)
      .regex(
        /^https:\/\/((maps\.app\.goo\.gl|goo\.gl\/maps)\/[\w-]+|(www\.)?google\.com\/maps\/place\/\S+)$/,
      ),
  })
  .strict();

export const similarQuery = z.object({ name: z.string().trim().min(2).max(100), lat, lng }).strict();

export const newPlace = z
  .object({
    id: z.uuid().optional(),
    name: z.string().trim().min(2).max(100),
    city: z.string().trim().max(100).optional(),
    category: z.enum(categories),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    address: z.string().trim().min(1).max(200).optional(),
    street: z.string().trim().min(1).max(100).optional(),
    village: z.string().trim().min(1).max(100).optional(),
    commune: z.string().trim().min(1).max(100).optional(),
    district: z.string().trim().min(1).max(100).optional(),
    province: z.string().trim().min(1).max(100).optional(),
    postcode: z
      .string()
      .regex(/^[\w -]{3,12}$/)
      .optional(),
    country: z
      .string()
      .regex(/^[A-Z]{2}$/)
      .optional(),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[\d\s()-]{6,24}$/)
      .optional(),
    website: z
      .url({ protocol: /^https?$/ })
      .max(300)
      .optional(),
    link: z
      .string()
      .max(500)
      .regex(/^https:\/\/(www\.google\.com\/maps|maps\.google\.com|maps\.app\.goo\.gl)\//)
      .optional(),
  })
  .strict();

export const placeReport = z
  .object({ reason: z.enum(['wrong_spot', 'closed', 'not_real', 'duplicate']) })
  .strict();

export type PlaceSearch = z.infer<typeof placeSearch>;
export type Spot = z.infer<typeof spot>;
export type NewPlace = z.infer<typeof newPlace>;
export type PlaceReport = z.infer<typeof placeReport>;
