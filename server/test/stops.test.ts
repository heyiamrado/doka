import { randomUUID } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { api, createTrip, joinTrip, memberIdOf, sampleTrip, signUp, userIdOf } from './helpers.js';

type Day = { id: string; date: string };
type Stop = { id: string; dayId: string; position: string; time?: string; visit?: string };

async function setup() {
  const owner = await signUp();
  const trip = await createTrip(owner.cookie);
  const days = (await api().get(`/api/v1/trips/${trip.id}/days`).set('Cookie', owner.cookie)).body as Day[];
  const path = `/api/v1/trips/${trip.id}`;
  const add = (body: Record<string, unknown>, cookie = owner.cookie) =>
    api().post(`${path}/stops`).set('Cookie', cookie).send(body);
  const list = async () =>
    ((await api().get(`${path}/stops`).set('Cookie', owner.cookie)).body as Stop[]).filter(Boolean);
  return { owner, trip, days, path, add, list };
}

const idsOn = (stops: Stop[], dayId: string) =>
  stops.filter((stop) => stop.dayId === dayId).map((stop) => stop.id);

describe('days and stops', () => {
  it('needs a session and membership', async () => {
    const { trip, owner } = await setup();
    expect((await api().get(`/api/v1/trips/${trip.id}/stops`)).status).toBe(401);
    const stranger = await signUp();
    expect((await api().get(`/api/v1/trips/${trip.id}/stops`).set('Cookie', stranger.cookie)).status).toBe(
      404,
    );
    expect((await api().get(`/api/v1/trips/${trip.id}/days`).set('Cookie', stranger.cookie)).status).toBe(
      404,
    );
    expect(
      (await api().post(`/api/v1/trips/${trip.id}/stops`).set('Cookie', stranger.cookie).send({})).status,
    ).toBe(404);
    expect((await api().get(`/api/v1/trips/${trip.id}/days`).set('Cookie', owner.cookie)).status).toBe(200);
  });

  it('lists one day per date in order', async () => {
    const { days } = await setup();
    expect(days.map((day) => day.date)).toEqual(['2027-01-10', '2027-01-11', '2027-01-12', '2027-01-13']);
  });

  it('adds stops at the end of their day, once per id', async () => {
    const { days, add, list } = await setup();
    const dayId = days[0]?.id;
    const id = randomUUID();
    const first = await add({ id, dayId, placeId: 'place-durian', time: '09:30', expectedCost: 500 });
    expect(first.status).toBe(201);
    expect(first.body).toMatchObject({
      id,
      dayId,
      placeId: 'place-durian',
      time: '09:30',
      expectedCost: 500,
    });
    expect((await add({ id, dayId, placeId: 'place-durian' })).body.id).toBe(id);
    const second = await add({ dayId, placeId: 'place-kep' });
    expect(second.body.position > first.body.position).toBe(true);
    expect(idsOn(await list(), dayId ?? '')).toEqual([id, second.body.id]);
  });

  it('drops an empty day that is outside new trip dates', async () => {
    const { owner, path, days, add } = await setup();
    const stop = (await add({ id: randomUUID(), dayId: days[0]?.id, placeId: 'place-durian' })).body as Stop;
    await api()
      .patch(path)
      .set('Cookie', owner.cookie)
      .send({ startDate: '2027-01-12', endDate: '2027-01-15' });
    const dates = async () =>
      ((await api().get(`${path}/days`).set('Cookie', owner.cookie)).body as Day[]).map((day) => day.date);
    expect(await dates()).toEqual(['2027-01-10', '2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15']);
    await api().delete(`${path}/stops/${stop.id}`).set('Cookie', owner.cookie);
    expect(await dates()).toEqual(['2027-01-12', '2027-01-13', '2027-01-14', '2027-01-15']);
  });

  it('rejects bad input and days from another trip', async () => {
    const { days, add, owner } = await setup();
    const dayId = days[0]?.id;
    expect((await add({ dayId, placeId: 'p', time: '25:00' })).status).toBe(400);
    expect((await add({ dayId, placeId: 'p', position: 'a0' })).status).toBe(400);
    expect((await add({ dayId, placeId: 'p', expectedCost: -1 })).status).toBe(400);
    const other = await createTrip(owner.cookie, sampleTrip({ name: 'Other' }));
    const otherDays = (await api().get(`/api/v1/trips/${other.id}/days`).set('Cookie', owner.cookie))
      .body as Day[];
    const wrong = await add({ dayId: otherDays[0]?.id, placeId: 'p' });
    expect(wrong.status).toBe(404);
    expect(wrong.body.code).toBe('not_found');
  });

  it('keeps viewers read-only', async () => {
    const { owner, trip, days, add } = await setup();
    const viewer = await signUp();
    await joinTrip(viewer.cookie, trip.inviteCode);
    const memberId = await memberIdOf(owner.cookie, trip.id, await userIdOf(viewer.cookie));
    await api()
      .patch(`/api/v1/trips/${trip.id}/members/${memberId}`)
      .set('Cookie', owner.cookie)
      .send({ role: 'viewer' });
    expect((await add({ dayId: days[0]?.id, placeId: 'p' }, viewer.cookie)).status).toBe(403);
    expect((await api().get(`/api/v1/trips/${trip.id}/stops`).set('Cookie', viewer.cookie)).status).toBe(200);
  });

  it('edits, moves to the end of another day and clears fields', async () => {
    const { days, add, path, owner, list } = await setup();
    const [one, two] = [days[0]?.id ?? '', days[1]?.id ?? ''];
    const stop = (await add({ dayId: one, placeId: 'a', time: '08:00', notes: 'Early' })).body as Stop;
    const there = (await add({ dayId: two, placeId: 'b' })).body as Stop;
    const moved = await api()
      .patch(`${path}/stops/${stop.id}`)
      .set('Cookie', owner.cookie)
      .send({ dayId: two, time: null, notes: null, visit: 'arrived' });
    expect(moved.status).toBe(200);
    expect(moved.body.time).toBeUndefined();
    expect(moved.body.notes).toBeUndefined();
    expect(moved.body.visit).toBe('arrived');
    expect(idsOn(await list(), two)).toEqual([there.id, stop.id]);
  });

  it('reorders a day and ignores stops from other days', async () => {
    const { days, add, path, owner, list } = await setup();
    const [one, two] = [days[0]?.id ?? '', days[1]?.id ?? ''];
    const a = (await add({ dayId: one, placeId: 'a' })).body as Stop;
    const b = (await add({ dayId: one, placeId: 'b' })).body as Stop;
    const c = (await add({ dayId: one, placeId: 'c' })).body as Stop;
    const elsewhere = (await add({ dayId: two, placeId: 'd' })).body as Stop;
    const response = await api()
      .put(`${path}/days/${one}/order`)
      .set('Cookie', owner.cookie)
      .send({ ids: [c.id, a.id, elsewhere.id, b.id] });
    expect(response.status).toBe(204);
    const stops = await list();
    expect(idsOn(stops, one)).toEqual([c.id, a.id, b.id]);
    expect(stops.find((stop) => stop.id === elsewhere.id)?.dayId).toBe(two);
  });

  it('removes a stop and puts it back exactly with undo', async () => {
    const { days, add, path, owner, list } = await setup();
    const dayId = days[0]?.id ?? '';
    const a = (await add({ dayId, placeId: 'a' })).body as Stop;
    const b = (await add({ dayId, placeId: 'b', time: '10:00' })).body as Stop & Record<string, unknown>;
    const removed = await api().delete(`${path}/stops/${b.id}`).set('Cookie', owner.cookie);
    expect(removed.body).toEqual(b);
    expect((await api().delete(`${path}/stops/${b.id}`).set('Cookie', owner.cookie)).status).toBe(404);
    const body = { dayId: b.dayId, placeId: 'b', position: b.position, time: '10:00', expectedCost: 0 };
    const back = await api().put(`${path}/stops/${b.id}`).set('Cookie', owner.cookie).send(body);
    expect(back.body).toEqual(b);
    expect(idsOn(await list(), dayId)).toEqual([a.id, b.id]);
  });

  it('won’t let a stop id from another trip be overwritten', async () => {
    const { days, add, owner } = await setup();
    const mine = (await add({ dayId: days[0]?.id, placeId: 'a' })).body as Stop & Record<string, unknown>;
    const other = await createTrip(owner.cookie, sampleTrip({ name: 'Other' }));
    const otherDays = (await api().get(`/api/v1/trips/${other.id}/days`).set('Cookie', owner.cookie))
      .body as Day[];
    const hijack = await api()
      .put(`/api/v1/trips/${other.id}/stops/${mine.id}`)
      .set('Cookie', owner.cookie)
      .send({ dayId: otherDays[0]?.id, placeId: 'x', position: 'a0', expectedCost: 0 });
    expect(hijack.status).toBe(409);
  });

  it('keeps days that still hold stops when the trip gets shorter, and deletes stops with the trip', async () => {
    const { days, add, path, owner, trip } = await setup();
    await add({ dayId: days[3]?.id, placeId: 'last' });
    await api().patch(path).set('Cookie', owner.cookie).send({ endDate: '2027-01-11' });
    const left = (await api().get(`${path}/days`).set('Cookie', owner.cookie)).body as Day[];
    expect(left.map((day) => day.date)).toEqual(['2027-01-10', '2027-01-11', '2027-01-13']);
    await api().delete(path).set('Cookie', owner.cookie);
    expect((await api().get(`/api/v1/trips/${trip.id}/stops`).set('Cookie', owner.cookie)).status).toBe(404);
  });
});
