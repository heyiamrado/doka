import { request } from '@/lib/api/client';
import { formWith } from '@/lib/api/upload';
import { newId } from '@/lib/ids';
import { db } from '@/lib/local-db';
import { enqueue, outbox, queued, type Handlers } from '@/lib/outbox';

import type { DaySession, Photo, TrackPoint } from '../domain/types';
import type { JourneyRepository } from './journey-repository';
import { localJourney } from './local-journey-repository';

const base = (tripId: string) => `/api/v1/trips/${tripId}/sessions`;

const bodyOf = ({ dayId, status, startedAt, endedAt }: DaySession) => ({ dayId, status, startedAt, endedAt });

const sessionIdOf = (key: string) => key.replace(/^start:/, '').split(':')[0] ?? key;

const photoIdOf = (key: string) => key.replace(/^new:/, '').replace(/:file$/, '');

const photos = (tripId: string) => `/api/v1/trips/${tripId}/photos`;

const undoTime = 6000;

const metaOf = ({ sessionId, stopId, lat, lng, takenAt, width, height, caption, isPublic }: Photo) => ({
  sessionId,
  stopId,
  lat,
  lng,
  takenAt,
  width: Math.round(width),
  height: Math.round(height),
  caption: caption || undefined,
  isPublic: !!isPublic,
});

const commandsOf = (id: string) => outbox.getState().commands.filter((item) => photoIdOf(item.key) === id);

const drop = (ids: string[]) =>
  outbox.setState(({ commands }) => ({ commands: commands.filter((item) => !ids.includes(item.id)) }));

function keepPhotos(tripId: string, remote: Photo[]) {
  const pending = new Set(queued(tripId).map((item) => photoIdOf(item.key)));
  db.setState((state) => {
    const others = Object.values(state.photos).filter(
      (item) => item.tripId !== tripId || pending.has(item.id),
    );
    const fresh = remote.filter((item) => !pending.has(item.id)).map((item) => ({ ...item, tripId }));
    return { photos: Object.fromEntries([...others, ...fresh].map((item) => [item.id, item])) };
  });
}

function queuePhoto(photo: Photo) {
  enqueue({ tripId: photo.tripId, type: 'photo.save', key: `new:${photo.id}`, body: metaOf(photo) });
  enqueue({ tripId: photo.tripId, type: 'photo.file', key: `${photo.id}:file`, body: { uri: photo.uri } });
}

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
  'photo.save': async ({ tripId, key, body }) => {
    await request(`${photos(tripId)}/${photoIdOf(key)}`, { method: 'PUT', body: JSON.stringify(body) });
  },
  'photo.file': async ({ tripId, key, body }) => {
    const form = await formWith('photo', (body as { uri: string }).uri);
    await request(`${photos(tripId)}/${photoIdOf(key)}/file`, { method: 'PUT', body: form });
  },
  'photo.delete': async ({ tripId, key }) => {
    await request(`${photos(tripId)}/${photoIdOf(key)}`, { method: 'DELETE' });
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

  async photos(tripId) {
    const remote = await request<Photo[]>(photos(tripId)).catch(() => undefined);
    if (remote) keepPhotos(tripId, remote);
    return localJourney.photos(tripId);
  },

  async addPhotos(tripId, userId, inputs) {
    const added = await localJourney.addPhotos(tripId, userId, inputs);
    added.forEach(queuePhoto);
    return added;
  },

  async updatePhoto(id, changes) {
    const photo = await localJourney.updatePhoto(id, changes);
    enqueue({ tripId: photo.tripId, type: 'photo.save', key: id, body: metaOf(photo) });
    return photo;
  },

  async removePhoto(id) {
    const photo = await localJourney.removePhoto(id);
    const waiting = commandsOf(id);
    drop(waiting.map((item) => item.id));
    if (!waiting.some((item) => item.key === `new:${id}`)) {
      enqueue({ tripId: photo.tripId, type: 'photo.delete', key: id, body: null }, Date.now() + undoTime);
    }
    return photo;
  },

  async restorePhoto(photo) {
    const restored = await localJourney.restorePhoto(photo);
    const deleting = commandsOf(photo.id).filter((item) => item.type === 'photo.delete');
    drop(deleting.map((item) => item.id));
    if (deleting.length === 0) queuePhoto(restored);
    return restored;
  },
};
