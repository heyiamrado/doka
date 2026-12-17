import { z } from 'zod';

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Time like 09:30');

const placeId = z.string().trim().min(1).max(100);

const notes = z.string().trim().max(2000);

const money = z.number().int().min(0).max(1e13);

const visit = z.enum(['arrived', 'skipped']);

export const newStop = z
  .object({
    id: z.uuid().optional(),
    dayId: z.uuid(),
    placeId,
    time: time.optional(),
    notes: notes.optional(),
    expectedCost: money.default(0),
  })
  .strict();

export const stopChanges = z
  .object({
    dayId: z.uuid(),
    time: time.nullable(),
    notes: notes.nullable(),
    expectedCost: money,
    visit: visit.nullable(),
  })
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Nothing to update');

export const savedStop = z
  .object({
    dayId: z.uuid(),
    placeId,
    position: z.string().regex(/^[0-9A-Za-z]{1,64}$/, 'Position key'),
    time: time.optional(),
    notes: notes.optional(),
    expectedCost: money,
    visit: visit.optional(),
    source: z.enum(['check-in']).optional(),
  })
  .strict();

export const stopParams = z.object({ tripId: z.uuid(), stopId: z.uuid() }).strict();

export const dayParams = z.object({ tripId: z.uuid(), dayId: z.uuid() }).strict();

export const order = z.object({ ids: z.array(z.uuid()).min(1).max(200) }).strict();

export type NewStop = z.infer<typeof newStop>;
export type StopChanges = z.infer<typeof stopChanges>;
export type SavedStop = z.infer<typeof savedStop>;
