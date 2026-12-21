import { z } from 'zod';

export const checkInParams = z.object({ tripId: z.uuid(), checkInId: z.uuid() }).strict();

export const newCheckIn = z
  .object({
    placeId: z.string().trim().min(1).max(100),
    stopId: z.uuid().optional(),
    sessionId: z.uuid().optional(),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    at: z.iso.datetime({ offset: true }),
    localAt: z.iso.datetime({ local: true }),
    isMocked: z.boolean().default(false),
  })
  .strict();

export type NewCheckIn = z.infer<typeof newCheckIn>;
