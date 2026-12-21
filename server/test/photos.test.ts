import { randomUUID } from 'node:crypto';

import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { db } from '../src/db/client.js';
import { place } from '../src/db/schema.js';
import { api, createTrip, joinTrip, memberIdOf, sampleTrip, signUp, userIdOf } from './helpers.js';

const image = () =>
  sharp({ create: { width: 4000, height: 3000, channels: 3, background: '#88aaff' } })
    .jpeg()
    .toBuffer();

const download = async (url: string) => (await fetch(url)).status;

const shot = (changes: object = {}) => ({
  lat: 0.51,
  lng: 0.58,
  takenAt: '2027-01-10T03:00:00.000Z',
  width: 4000,
  height: 3000,
  ...changes,
});

async function setup() {
  const placeId = `fixture:${randomUUID()}`;
  await db.insert(place).values({
    id: placeId,
    name: 'Fixture Market',
    city: 'Kampot',
    category: 'market',
    location: { x: 0.58, y: 0.51 },
    radius: 80,
  });
  const owner = await signUp();
  const trip = await createTrip(owner.cookie, sampleTrip());
  const base = `/api/v1/trips/${trip.id}`;
  const days = (await api().get(`${base}/days`).set('Cookie', owner.cookie)).body as { id: string }[];
  const stop = await api()
    .post(`${base}/stops`)
    .set('Cookie', owner.cookie)
    .send({ dayId: days[0]?.id, placeId });
  return { owner, trip, base, placeId, stopId: stop.body.id as string };
}

async function upload(cookie: string[], base: string, id: string, body: object) {
  await api().put(`${base}/photos/${id}`).set('Cookie', cookie).send(body);
  return api()
    .put(`${base}/photos/${id}/file`)
    .set('Cookie', cookie)
    .attach('photo', await image(), 'p.jpg');
}

describe('journey photos', () => {
  it('saves a photo, stores a smaller private copy and shows it to the trip', async () => {
    const { owner, trip, base, placeId, stopId } = await setup();
    const id = randomUUID();
    const saved = await api().put(`${base}/photos/${id}`).set('Cookie', owner.cookie).send(shot({ stopId }));
    expect(saved.status).toBe(200);
    expect(saved.body).toMatchObject({ id, placeId, stopId, isPublic: false, uri: null });
    expect((await api().get(`${base}/photos`).set('Cookie', owner.cookie)).body).toEqual([]);
    const sent = await api()
      .put(`${base}/photos/${id}/file`)
      .set('Cookie', owner.cookie)
      .attach('photo', await image(), 'p.jpg');
    expect(sent.status).toBe(200);
    expect(sent.body).toMatchObject({ width: 2048, height: 1536 });
    expect(sent.body.uri).toContain('photos/');
    const mate = await signUp();
    await joinTrip(mate.cookie, trip.inviteCode);
    const listed = (await api().get(`${base}/photos`).set('Cookie', mate.cookie)).body as { id: string }[];
    expect(listed.map((item) => item.id)).toEqual([id]);
    const again = await api()
      .put(`${base}/photos/${id}/file`)
      .set('Cookie', owner.cookie)
      .attach('photo', await image(), 'p.jpg');
    expect(await download(sent.body.uri)).toBe(404);
    expect(await download(again.body.uri)).toBe(200);
  });

  it('shows public photos on the place page only', async () => {
    const { owner, base, placeId, stopId } = await setup();
    const shown = randomUUID();
    await upload(owner.cookie, base, shown, shot({ stopId, caption: 'Night market' }));
    await upload(owner.cookie, base, randomUUID(), shot({ stopId }));
    const stranger = await signUp();
    const path = `/api/v1/places/${encodeURIComponent(placeId)}/photos`;
    expect((await api().get(path).set('Cookie', stranger.cookie)).body).toEqual([]);
    await api()
      .put(`${base}/photos/${shown}`)
      .set('Cookie', owner.cookie)
      .send(shot({ stopId, caption: 'Night market', isPublic: true }));
    const moments = (await api().get(path).set('Cookie', stranger.cookie)).body as Record<string, unknown>[];
    expect(moments).toEqual([
      expect.objectContaining({ id: shown, caption: 'Night market', isPublic: true }),
    ]);
    expect(moments[0]).not.toHaveProperty('tripId');
    expect(moments[0]).not.toHaveProperty('lat');
    expect(moments[0]).not.toHaveProperty('userId');
    expect(typeof moments[0]?.name).toBe('string');
    expect((await api().get(path)).status).toBe(401);
  });

  it('deletes a photo and its file, twice safely, and with the trip', async () => {
    const { owner, trip, base } = await setup();
    const one = randomUUID();
    const first = await upload(owner.cookie, base, one, shot());
    const gone = await api().delete(`${base}/photos/${one}`).set('Cookie', owner.cookie);
    expect(gone.status).toBe(204);
    expect(await download(first.body.uri)).toBe(404);
    expect((await api().delete(`${base}/photos/${one}`).set('Cookie', owner.cookie)).status).toBe(204);
    const second = await upload(owner.cookie, base, randomUUID(), shot());
    expect((await api().delete(`/api/v1/trips/${trip.id}`).set('Cookie', owner.cookie)).status).toBe(204);
    expect(await download(second.body.uri)).toBe(404);
  });

  it('checks the body and the file', async () => {
    const { owner, base } = await setup();
    const id = randomUUID();
    const put = (body: object) => api().put(`${base}/photos/${id}`).set('Cookie', owner.cookie).send(body);
    expect((await put(shot({ width: 0 }))).status).toBe(400);
    expect((await put(shot({ caption: 'x'.repeat(141) }))).status).toBe(400);
    expect((await put(shot({ extra: true }))).status).toBe(400);
    const early = await api()
      .put(`${base}/photos/${id}/file`)
      .set('Cookie', owner.cookie)
      .attach('photo', await image(), 'p.jpg');
    expect(early.status).toBe(404);
    await put(shot());
    const text = await api()
      .put(`${base}/photos/${id}/file`)
      .set('Cookie', owner.cookie)
      .attach('photo', Buffer.from('not an image'), { filename: 'p.jpg', contentType: 'image/jpeg' });
    expect(text.status).toBe(415);
  });

  it('needs a session and membership; only the owner changes a photo; viewers can add', async () => {
    const { owner, trip, base } = await setup();
    const id = randomUUID();
    expect((await api().get(`${base}/photos`)).status).toBe(401);
    expect((await api().put(`${base}/photos/${id}`).send(shot())).status).toBe(401);
    expect((await api().delete(`${base}/photos/${id}`)).status).toBe(401);
    const stranger = await signUp();
    expect((await api().get(`${base}/photos`).set('Cookie', stranger.cookie)).status).toBe(404);
    expect((await api().put(`${base}/photos/${id}`).set('Cookie', stranger.cookie).send(shot())).status).toBe(
      404,
    );
    await upload(owner.cookie, base, id, shot());
    const viewer = await signUp();
    await joinTrip(viewer.cookie, trip.inviteCode);
    const viewerId = await memberIdOf(owner.cookie, trip.id, await userIdOf(viewer.cookie));
    await api().patch(`${base}/members/${viewerId}`).set('Cookie', owner.cookie).send({ role: 'viewer' });
    const taken = await api()
      .put(`${base}/photos/${id}`)
      .set('Cookie', viewer.cookie)
      .send(shot({ isPublic: true }));
    expect(taken.status).toBe(409);
    expect((await api().delete(`${base}/photos/${id}`).set('Cookie', viewer.cookie)).status).toBe(404);
    const file = await api()
      .put(`${base}/photos/${id}/file`)
      .set('Cookie', viewer.cookie)
      .attach('photo', await image(), 'p.jpg');
    expect(file.status).toBe(404);
    expect((await upload(viewer.cookie, base, randomUUID(), shot())).status).toBe(200);
  });
});
