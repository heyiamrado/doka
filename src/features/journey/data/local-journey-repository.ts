import { AppError } from '@/lib/app-error';
import { newId } from '@/lib/ids';
import { db, latency } from '@/lib/local-db';
import { loopAround, walkPath } from '@/lib/local-db/walk';

import { nextStatus } from '../domain/session-machine';
import type { DaySession, Photo } from '../domain/types';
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

const findPhoto = (id: string) => {
  const photo = db.getState().photos[id];
  if (!photo) throw new AppError('not-found', 'Photo not found');
  return photo;
};

const savePhoto = (photo: Photo) => {
  db.setState((state) => ({ photos: { ...state.photos, [photo.id]: photo } }));
  return photo;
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

  async photos(tripId) {
    await latency();
    return Object.values(db.getState().photos)
      .filter((photo) => photo.tripId === tripId)
      .sort((a, b) => a.takenAt.localeCompare(b.takenAt));
  },

  async addPhotos(tripId, userId, inputs) {
    await latency();
    const { stops } = db.getState();
    const added = inputs.map((input) => ({
      ...input,
      id: newId(),
      tripId,
      userId,
      placeId: input.stopId ? stops[input.stopId]?.placeId : undefined,
    }));
    db.setState((state) => ({
      photos: { ...state.photos, ...Object.fromEntries(added.map((photo) => [photo.id, photo])) },
    }));
    return added;
  },

  async updatePhoto(id, changes) {
    await latency();
    const photo = findPhoto(id);
    const placeId = photo.placeId ?? (photo.stopId ? db.getState().stops[photo.stopId]?.placeId : undefined);
    return savePhoto({ ...photo, placeId, ...changes });
  },

  async removePhoto(id) {
    await latency();
    const photo = findPhoto(id);
    db.setState((state) => {
      const { [id]: _, ...photos } = state.photos;
      return { photos };
    });
    return photo;
  },

  async restorePhoto(photo) {
    await latency();
    return savePhoto(photo);
  },
};
