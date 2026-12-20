import { differenceInCalendarDays } from 'date-fns';
import { z } from 'zod';

import { currency } from './me.js';

const maxDays = 90;

const isoDate = z.iso.date();

const name = z.string().trim().min(1).max(80);

const origin = z
  .object({
    name: z.string().trim().min(1).max(120),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  })
  .strict();

const money = z.number().int().min(0).max(1e13);

const span = ({ startDate, endDate }: { startDate?: string; endDate?: string }) =>
  !startDate || !endDate || differenceInCalendarDays(endDate, startDate) + 1;

export const fits = (dates: { startDate?: string; endDate?: string }) => {
  const days = span(dates);
  return days === true || (days >= 1 && days <= maxDays);
};

export const dateMessage = `Dates must run forward and last at most ${maxDays} days`;

const dateRule = { message: dateMessage, path: ['endDate'] };

export const newTrip = z
  .object({
    id: z.uuid().optional(),
    name,
    destination: z.string().trim().min(1).max(120),
    startDate: isoDate,
    endDate: isoDate,
    currency,
    status: z.enum(['planning', 'active']).default('planning'),
    budget: money.optional(),
    origin: origin.optional(),
    guests: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  })
  .strict()
  .refine(fits, dateRule);

export const tripChanges = z
  .object({
    name,
    destination: z.string().trim().min(1).max(120),
    startDate: isoDate,
    endDate: isoDate,
    currency,
    status: z.enum(['planning', 'active', 'completed', 'archived']),
    budget: money.nullable(),
    origin: origin.nullable(),
  })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Nothing to update');

export const tripParams = z.object({ tripId: z.uuid() }).strict();

export const budget = z
  .object({
    total: money.optional(),
    rows: z
      .array(
        z
          .object({
            category: z.enum(['food', 'transport', 'stay', 'tickets', 'shopping', 'other']),
            limit: money.optional(),
            extra: money.default(0),
          })
          .strict(),
      )
      .max(6)
      .refine(
        (rows) => new Set(rows.map((row) => row.category)).size === rows.length,
        'One row per category',
      ),
  })
  .strict();

export type Budget = z.infer<typeof budget>;

export const memberParams = z.object({ tripId: z.uuid(), memberId: z.uuid() }).strict();

export const guest = z.object({ name: z.string().trim().min(1).max(60) }).strict();

export const roleChange = z.object({ role: z.enum(['editor', 'viewer']) }).strict();

const code = z
  .string()
  .transform((value) => value.replace(/[\s-]/g, '').toUpperCase())
  .pipe(z.string().regex(/^[A-Z0-9]{10}$/, 'Ten letters or digits'));

export const inviteParams = z.object({ code }).strict();

export type NewTrip = z.infer<typeof newTrip>;
export type TripChanges = z.infer<typeof tripChanges>;
