import { request } from '@/lib/api/client';
import { newId } from '@/lib/ids';
import { db } from '@/lib/local-db';
import { enqueue, queued, type Handlers } from '@/lib/outbox';

import type { DaySession, TrackPoint } from '../domain/types';
import type { JourneyRepository } from './journey-repository';
import { localJourney } from './local-journey-repository';

const base = (tripId: string) => `/api/v1/trips/${tripId}/sessions`;

const bodyOf = ({ dayId, status, startedAt, endedAt }: DaySession) => ({ dayId, status, startedAt, endedAt });

const sessionIdOf = (key: string) => key.replace(/^start:/, '').split(':')[0] ?? key;

const waiting = (tripId: string) => new Set(queued(tripId).map((item) => sessionIdOf(item.key)));

function keep(tripId: string, userId: string, remote: DaySession[]) {
  const pending = waiting(tripId);
  db.setState((state) => {
    const others = Object.values(state.sessions).filter(
      (item) => item.tripId !== tripId || item.userId !== userId || pending.has(item.id),
    );
    const fresh = remote.filter((item) => !pending.has(item.id));
    return { sessions: Object.fromEntries([...others, ...fresh].map((item) => [item.id, item])) };
  });
}

const save = (tripId: string, key: string, body: unknown) =>
  request(`${base(tripId)}/${sessionIdOf(key)}`, { method: 'PUT', body: JSON.stringify(body) });

export const journeyCommands: Handlers = {
  'session.save': async ({ tripId, key, body }) => {
    await save(tripId, key, body);
  },
  'track.append': async ({ tripId, key, body }) => {
    await request(`${base(tripId)}/${sessionIdOf(key)}/points`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
};

export const apiJourney: JourneyRepository = {
  ...localJourney,

  async sessions(tripId, userId) {
    const remote = await request<DaySession[]>(base(tripId)).catch(() => undefined);
    if (remote) keep(tripId, userId, remote);
    return localJourney.sessions(tripId, userId);
  },

  async track(sessionId) {
    const local = await localJourney.track(sessionId);
    const session = db.getState().sessions[sessionId];
    if (local.length > 0 || !session || waiting(session.tripId).has(sessionId)) return local;
    const remote = await request<TrackPoint[]>(`${base(session.tripId)}/${sessionId}/points`).catch(() => []);
    db.setState((state) => ({ tracks: { ...state.tracks, [sessionId]: remote } }));
    return remote;
  },

  async start(tripId, dayId, userId) {
    const session = await localJourney.start(tripId, dayId, userId);
    enqueue({ tripId, type: 'session.save', key: `start:${session.id}`, body: bodyOf(session) });
    return session;
  },

  async apply(sessionId, action) {
    const session = await localJourney.apply(sessionId, action);
    enqueue({ tripId: session.tripId, type: 'session.save', key: session.id, body: bodyOf(session) });
    return session;
  },

  async append(sessionId, points) {
    await localJourney.append(sessionId, points);
    const session = db.getState().sessions[sessionId];
    if (!session || points.length === 0) return;
    enqueue({
      tripId: session.tripId,
      type: 'track.append',
      key: `${sessionId}:${newId()}`,
      body: { points },
    });
  },
};
