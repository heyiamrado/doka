import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { addDays, format } from 'date-fns';
import { describe, expect, it } from 'vitest';

import type { Category } from '../src/categories.js';
import { db } from '../src/db/client.js';
import { place } from '../src/db/schema.js';
import { scoreCheckIn } from '../src/points.js';
import { api, createTrip, joinTrip, memberIdOf, sampleTrip, signUp, userIdOf } from './helpers.js';

type Case = {
  name: string;
  category: Category;
  isFirstVisit: boolean;
  isPlanned: boolean;
  plannedTime?: string;
  at: string;
  lines: { key: string; points: number }[];
};

const cases = JSON.parse(
  readFileSync(new URL('../../docs/features/points-cases.json', import.meta.url), 'utf8'),
) as Case[];

const spot = { lat: 0.5146, lng: 0.5823 };

const today = format(new Date(), 'yyyy-MM-dd');

const localNow = () => format(new Date(), "yyyy-MM-dd'T'HH:mm:ss");

async function setup() {
  const placeId = `fixture:${randomUUID()}`;
  await db.insert(place).values({
    id: placeId,
    name: 'Kampot Riverside',
    city: 'Kampot',
    category: 'viewpoint',
    location: { x: spot.lng, y: spot.lat },
    radius: 120,
  });
  const owner = await signUp();
  const dates = {
    startDate: format(addDays(new Date(), -1), 'yyyy-MM-dd'),
    endDate: format(addDays(new Date(), 2), 'yyyy-MM-dd'),
  };
  const trip = await createTrip(owner.cookie, sampleTrip(dates));
  const base = `/api/v1/trips/${trip.id}`;
  return { owner, trip, placeId, base };
}

const at = (changes: object = {}) => ({
  ...spot,
  at: new Date().toISOString(),
  localAt: localNow(),
  ...changes,
});

describe('points rules on the server', () => {
  it.each(cases)('$name', ({ lines, ...input }) => {
    expect(scoreCheckIn(input)).toEqual(lines);
  });
});

describe('check-ins', () => {
  it('scores a planned stop on the server, marks it arrived and shows it to the trip', async () => {
    const { owner, trip, placeId, base } = await setup();
    const days = (await api().get(`${base}/days`).set('Cookie', owner.cookie)).body as {
      id: string;
      date: string;
    }[];
    const dayId = days.find((item) => item.date === today)?.id;
    const time = format(new Date(), 'HH:mm');
    const planned = await api()
      .post(`${base}/stops`)
      .set('Cookie', owner.cookie)
      .send({ dayId, placeId, time });
    const id = randomUUID();
    const saved = await api()
      .put(`${base}/check-ins/${id}`)
      .set('Cookie', owner.cookie)
      .send(at({ placeId }));
    expect(saved.status).toBe(200);
    expect(saved.body).toMatchObject({ id, placeId, stopId: planned.body.id });
    expect(saved.body.points).toEqual([
      { key: 'base', points: 25 },
      { key: 'first_visit', points: 15 },
      { key: 'planned_stop', points: 10 },
      { key: 'on_time', points: 5 },
    ]);
    const again = await api()
      .put(`${base}/check-ins/${id}`)
      .set('Cookie', owner.cookie)
      .send(at({ placeId }));
    expect(again.body).toEqual(saved.body);
    const stops = (await api().get(`${base}/stops`).set('Cookie', owner.cookie)).body as { visit?: string }[];
    expect(stops[0]?.visit).toBe('arrived');
    const mate = await signUp();
    await joinTrip(mate.cookie, trip.inviteCode);
    expect((await api().get(`${base}/check-ins`).set('Cookie', mate.cookie)).body).toHaveLength(1);
  });

  it('refuses mock locations, far away, repeats, other days and the future', async () => {
    const { owner, placeId, base } = await setup();
    const send = (body: object) =>
      api().put(`${base}/check-ins/${randomUUID()}`).set('Cookie', owner.cookie).send(body);
    const codes = async (body: object) => (await send(body)).body.code;
    expect(await codes(at({ placeId, isMocked: true }))).toBe('mocked_location');
    expect(await codes(at({ placeId, lat: spot.lat + 0.01 }))).toBe('too_far');
    expect(await codes(at({ placeId, localAt: '2030-01-01T10:00:00', at: '2030-01-01T03:00:00.000Z' }))).toBe(
      'bad_time',
    );
    expect(
      await codes(
        at({
          placeId,
          localAt: format(addDays(new Date(), -3), "yyyy-MM-dd'T'HH:mm:ss"),
          at: addDays(new Date(), -3).toISOString(),
        }),
      ),
    ).toBe('trip_not_active');
    expect((await send(at({ placeId }))).status).toBe(200);
    expect(await codes(at({ placeId }))).toBe('duplicate');
    expect((await send(at({ placeId: 'doka:nowhere' }))).status).toBe(404);
    expect((await send(at({ placeId, points: 999 }))).status).toBe(400);
  });

  it('gives first-visit points only once', async () => {
    const { owner, placeId, base } = await setup();
    const earlier = new Date(Date.now() - 7 * 60 * 60 * 1000);
    const first = await api()
      .put(`${base}/check-ins/${randomUUID()}`)
      .set('Cookie', owner.cookie)
      .send(at({ placeId, at: earlier.toISOString(), localAt: format(earlier, "yyyy-MM-dd'T'HH:mm:ss") }));
    expect(first.body.points.map((line: { key: string }) => line.key)).toContain('first_visit');
    const second = await api()
      .put(`${base}/check-ins/${randomUUID()}`)
      .set('Cookie', owner.cookie)
      .send(at({ placeId }));
    expect(second.body.points).toEqual([{ key: 'base', points: 25 }]);
  });

  it('needs a session and membership; viewers can check in; ids stay with their owner', async () => {
    const { owner, trip, placeId, base } = await setup();
    const id = randomUUID();
    expect((await api().get(`${base}/check-ins`)).status).toBe(401);
    expect((await api().put(`${base}/check-ins/${id}`).send(at({ placeId }))).status).toBe(401);
    const stranger = await signUp();
    expect((await api().get(`${base}/check-ins`).set('Cookie', stranger.cookie)).status).toBe(404);
    expect(
      (await api().put(`${base}/check-ins/${id}`).set('Cookie', stranger.cookie).send(at({ placeId })))
        .status,
    ).toBe(404);
    const viewer = await signUp();
    await joinTrip(viewer.cookie, trip.inviteCode);
    const viewerId = await memberIdOf(owner.cookie, trip.id, await userIdOf(viewer.cookie));
    await api()
      .patch(`/api/v1/trips/${trip.id}/members/${viewerId}`)
      .set('Cookie', owner.cookie)
      .send({ role: 'viewer' });
    expect(
      (await api().put(`${base}/check-ins/${id}`).set('Cookie', viewer.cookie).send(at({ placeId }))).status,
    ).toBe(200);
    expect(
      (await api().put(`${base}/check-ins/${id}`).set('Cookie', owner.cookie).send(at({ placeId }))).status,
    ).toBe(409);
  });
});

describe('check-in limit', () => {
  it('allows 30 check-in attempts an hour per person', async () => {
    const { owner, trip, base } = await setup();
    const send = () =>
      api().put(`${base}/check-ins/${randomUUID()}`).set('Cookie', owner.cookie).send({ placeId: 'bad' });
    for (let attempt = 0; attempt < 30; attempt += 1) expect((await send()).status).toBe(400);
    const blocked = await send();
    expect(blocked.status).toBe(429);
    expect(blocked.body.code).toBe('rate_limited');
    const mate = await signUp();
    await joinTrip(mate.cookie, trip.inviteCode);
    expect(
      (
        await api()
          .put(`${base}/check-ins/${randomUUID()}`)
          .set('Cookie', mate.cookie)
          .send({ placeId: 'bad' })
      ).status,
    ).toBe(400);
  });
});
