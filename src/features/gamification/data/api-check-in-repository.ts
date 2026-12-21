import { format } from 'date-fns';

import type { CheckIn } from '@/features/journey/domain/types';
import { request } from '@/lib/api/client';
import { AppError } from '@/lib/app-error';
import { db } from '@/lib/local-db';
import { enqueue, queued, type Handlers } from '@/lib/outbox';

import type { CheckInRepository } from './check-in-repository';
import { localCheckIns } from './local-check-in-repository';

const base = (tripId: string) => `/api/v1/trips/${tripId}/check-ins`;

const keepOne = (checkIn: CheckIn) =>
  db.setState((state) => ({ checkIns: { ...state.checkIns, [checkIn.id]: checkIn } }));

function keep(tripId: string, remote: CheckIn[]) {
  const waiting = new Set(queued(tripId).map((item) => item.key));
  db.setState((state) => {
    const others = Object.values(state.checkIns).filter(
      (item) => item.tripId !== tripId || waiting.has(item.id),
    );
    const fresh = remote.filter((item) => !waiting.has(item.id));
    return { checkIns: Object.fromEntries([...others, ...fresh].map((item) => [item.id, item])) };
  });
}

const pulling = new Map<string, Promise<void>>();

function refresh(tripId: string) {
  const running =
    pulling.get(tripId) ??
    request<CheckIn[]>(base(tripId))
      .then((remote) => keep(tripId, remote))
      .catch(() => undefined)
      .finally(() => pulling.delete(tripId));
  pulling.set(tripId, running);
  return running;
}

export const checkInCommands: Handlers = {
  'checkin.create': async ({ tripId, key, body }) => {
    const saved = await request<CheckIn>(`${base(tripId)}/${key}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    });
    keepOne(saved);
  },
};

export const apiCheckIns: CheckInRepository = {
  ...localCheckIns,

  async checkIns(tripId) {
    await refresh(tripId);
    return localCheckIns.checkIns(tripId);
  },

  async checkIn(tripId, userId, { isMocked, ...input }) {
    if (isMocked) throw new AppError('validation', 'Turn off mock locations to check in.');
    const { checkIn } = await localCheckIns.checkIn(tripId, userId, input);
    const preview = { ...checkIn, isPending: true };
    keepOne(preview);
    const { placeId, stopId, sessionId, lat, lng, at } = input;
    const localAt = format(new Date(at), "yyyy-MM-dd'T'HH:mm:ss");
    enqueue({
      tripId,
      type: 'checkin.create',
      key: checkIn.id,
      body: { placeId, stopId, sessionId, lat, lng, at, localAt, isMocked: false },
    });
    return { checkIn: preview };
  },
};
