import { z } from 'zod';

export const photoParams = z.object({ tripId: z.uuid(), photoId: z.uuid() }).strict();

export const savedPhoto = z
  .object({
    sessionId: z.uuid().optional(),
    stopId: z.uuid().optional(),
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    takenAt: z.iso.datetime({ offset: true }),
    width: z.int().min(1).max(20000),
    height: z.int().min(1).max(20000),
    caption: z.string().trim().max(140).optional(),
    isPublic: z.boolean().default(false),
  })
  .strict();

export type SavedPhoto = z.infer<typeof savedPhoto>;
