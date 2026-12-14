import { AppError } from '@/lib/app-error';
import { newId } from '@/lib/ids';
import { db, latency } from '@/lib/local-db';
import { loopAround, walkPath } from '@/lib/local-db/walk';

import { nextStatus } from '../domain/session-machine';
import type { DaySession } from '../domain/types';
import type { JourneyRepository } from './journey-repository';

const findSession = (id: string) => {
  const session = db.getState().sessions[id];
  if (!session) throw new AppError('not-found', 'Day not found');
  return session;
};

const save = (session: DaySession) => {
  db.setState((state) => ({ sessions: { ...state.sessions, [session.id]: session } }));
  return session;
};

export const localJourney: JourneyRepository = {
  async sessions(tripId, userId) {
    await latency();
    return Object.values(db.getState().sessions).filter(
      (session) => session.tripId === tripId && session.userId === userId,
    );
  },

  async track(sessionId) {
    await latency();
    return db.getState().tracks[sessionId] ?? [];
  },

  async checkIns(tripId, userId) {
    await latency();
    return Object.values(db.getState().checkIns).filter(
      (checkIn) => checkIn.tripId === tripId && checkIn.userId === userId,
    );
  },

  async demoRoute(dayId) {
    await latency();
    const { stops, places } = db.getState();
    const spots = Object.values(stops)
      .filter((stop) => stop.dayId === dayId)
      .sort((a, b) => (a.position < b.position ? -1 : 1))
      .flatMap((stop) => {
        const place = places[stop.placeId];
        return place ? [{ lat: place.lat, lng: place.lng }] : [];
      });
    const first = spots[0];
    if (!first) return [];
    return walkPath(spots.length > 1 ? spots : loopAround(first));
  },

  async start(tripId, dayId, userId) {
    await latency();
    const open = Object.values(db.getState().sessions).find(
      (session) => session.userId === userId && session.status !== 'ended',
    );
    if (open) throw new AppError('conflict', 'Another day is still recording');
    return save({
      id: newId(),
      tripId,
      userId,
      dayId,
      status: 'active',
      startedAt: new Date().toISOString(),
    });
  },

  async apply(sessionId, action) {
    await latency();
    const session = findSession(sessionId);
    const status = nextStatus(session.status, action);
    return save({ ...session, status, ...(status === 'ended' ? { endedAt: new Date().toISOString() } : {}) });
  },

  async append(sessionId, points) {
    findSession(sessionId);
    db.setState((state) => ({
      tracks: { ...state.tracks, [sessionId]: [...(state.tracks[sessionId] ?? []), ...points] },
    }));
  },
};
