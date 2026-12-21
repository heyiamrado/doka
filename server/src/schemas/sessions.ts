import { z } from 'zod';

const when = z.iso.datetime({ offset: true });

export const sessionParams = z.object({ tripId: z.uuid(), sessionId: z.uuid() }).strict();

export const savedSession = z
  .object({
    dayId: z.uuid(),
    status: z.enum(['active', 'paused', 'ended']),
    startedAt: when,
    endedAt: when.optional(),
  })
  .strict();

export const newPoints = z
  .object({
    points: z
      .array(
        z
          .object({
            lat: z.number().min(-90).max(90),
            lng: z.number().min(-180).max(180),
            at: when,
            gap: z.boolean().optional(),
          })
          .strict(),
      )
      .min(1)
      .max(500),
  })
  .strict();

export type SavedSession = z.infer<typeof savedSession>;

export type NewPoints = z.infer<typeof newPoints>;
