import { randomUUID } from 'node:crypto';

import { format } from 'date-fns';
import { describe, expect, it } from 'vitest';

import { db } from '../src/db/client.js';
import { place } from '../src/db/schema.js';
import { api, createTrip, joinTrip, memberIdOf, sampleTrip, signUp, userIdOf } from './helpers.js';

const spot = { lat: 0.5246, lng: 0.5923 };

async function fixturePlace(createdBy?: string) {
  const id = createdBy ? `doka:${randomUUID()}` : `fixture:${randomUUID()}`;
  await db.insert(place).values({
    id,
    name: 'Fixture Cafe',
    city: 'Kampot',
    category: 'cafe',
    location: { x: spot.lng, y: spot.lat },
    radius: 100,
    ...(createdBy ? { createdBy, status: 'private' as const } : {}),
  });
  return id;
}

async function setup() {
  const owner = await signUp();
  const today = format(new Date(), 'yyyy-MM-dd');
  const trip = await createTrip(owner.cookie, sampleTrip({ startDate: today, endDate: today }));
  const base = `/api/v1/trips/${trip.id}`;
  const viewer = await signUp();
  await joinTrip(viewer.cookie, trip.inviteCode);
  const viewerId = await memberIdOf(owner.cookie, trip.id, await userIdOf(viewer.cookie));
  await api().patch(`${base}/members/${viewerId}`).set('Cookie', owner.cookie).send({ role: 'viewer' });
  const days = (await api().get(`${base}/days`).set('Cookie', owner.cookie)).body as { id: string }[];
  return { owner, viewer, trip, base, dayId: days[0]?.id ?? '' };
}

describe('role and ownership rules', () => {
  it('hides the invite code from viewers', async () => {
    const { owner, viewer, trip, base } = await setup();
    expect((await api().get(base).set('Cookie', owner.cookie)).body.inviteCode).toBe(trip.inviteCode);
    expect((await api().get(base).set('Cookie', viewer.cookie)).body).not.toHaveProperty('inviteCode');
    const listed = (await api().get('/api/v1/trips').set('Cookie', viewer.cookie)).body as {
      id: string;
      inviteCode?: string;
    }[];
    expect(listed.find((item) => item.id === trip.id)).not.toHaveProperty('inviteCode');
  });

  it('lets only owners and editors record a day', async () => {
    const { viewer, base, dayId } = await setup();
    const url = `${base}/sessions/${randomUUID()}`;
    const body = { dayId, status: 'active', startedAt: new Date().toISOString() };
    expect((await api().put(url).set('Cookie', viewer.cookie).send(body)).status).toBe(403);
    const points = { points: [{ lat: 1, lng: 1, at: new Date().toISOString() }] };
    expect((await api().post(`${url}/points`).set('Cookie', viewer.cookie).send(points)).status).toBe(403);
  });

  it('won’t add someone else’s private place as a stop', async () => {
    const { owner, base, dayId } = await setup();
    const stranger = await signUp();
    const hidden = await fixturePlace(await userIdOf(stranger.cookie));
    const tried = await api()
      .post(`${base}/stops`)
      .set('Cookie', owner.cookie)
      .send({ dayId, placeId: hidden });
    expect(tried.status).toBe(422);
    expect(tried.body.code).toBe('unknown_place');
    const mine = await fixturePlace(await userIdOf(owner.cookie));
    expect(
      (await api().post(`${base}/stops`).set('Cookie', owner.cookie).send({ dayId, placeId: mine })).status,
    ).toBe(201);
  });

  it('lets a viewer check in without changing the plan', async () => {
    const { owner, viewer, base, dayId } = await setup();
    const placeId = await fixturePlace();
    const stop = await api().post(`${base}/stops`).set('Cookie', owner.cookie).send({ dayId, placeId });
    const checked = await api()
      .put(`${base}/check-ins/${randomUUID()}`)
      .set('Cookie', viewer.cookie)
      .send({
        ...spot,
        placeId,
        stopId: stop.body.id,
        at: new Date().toISOString(),
        localAt: format(new Date(), "yyyy-MM-dd'T'HH:mm:ss"),
      });
    expect(checked.status).toBe(200);
    const stops = (await api().get(`${base}/stops`).set('Cookie', owner.cookie)).body as {
      id: string;
      visit?: string;
    }[];
    expect(stops.find((item) => item.id === stop.body.id)?.visit).toBeUndefined();
  });

  it('refuses links to a recording or stop from another trip or person', async () => {
    const { owner, trip, base } = await setup();
    const other = await setup();
    const theirs = randomUUID();
    await api()
      .put(`${other.base}/sessions/${theirs}`)
      .set('Cookie', other.owner.cookie)
      .send({ dayId: other.dayId, status: 'active', startedAt: new Date().toISOString() });
    const photo = await api()
      .put(`${base}/photos/${randomUUID()}`)
      .set('Cookie', owner.cookie)
      .send({ sessionId: theirs, lat: 1, lng: 1, takenAt: new Date().toISOString(), width: 10, height: 10 });
    expect(photo.status).toBe(422);
    expect(photo.body.code).toBe('unknown_session');
    const placeId = await fixturePlace();
    const foreignStop = await api()
      .post(`${other.base}/stops`)
      .set('Cookie', other.owner.cookie)
      .send({ dayId: other.dayId, placeId });
    const me = await memberIdOf(owner.cookie, trip.id, await userIdOf(owner.cookie));
    const expense = await api()
      .put(`${base}/expenses/${randomUUID()}`)
      .set('Cookie', owner.cookie)
      .send({
        title: 'Coffee',
        category: 'food',
        amount: 300,
        currency: 'USD',
        rate: 1,
        baseAmount: 300,
        paidBy: me,
        spentAt: '2027-01-10T09:00:00',
        splitMethod: 'equal',
        shares: [{ id: randomUUID(), memberId: me, amount: 300 }],
        updatedAt: new Date().toISOString(),
        stopId: foreignStop.body.id,
      });
    expect(expense.status).toBe(422);
    expect(expense.body.code).toBe('unknown_stop');
  });
});
