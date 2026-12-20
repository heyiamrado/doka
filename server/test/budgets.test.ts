import { describe, expect, it } from 'vitest';

import { api, createTrip, joinTrip, memberIdOf, signUp, userIdOf } from './helpers.js';

const plan = {
  total: 50000,
  rows: [
    { category: 'food', limit: 20000, extra: 0 },
    { category: 'stay', extra: 1500 },
  ],
};

async function setup() {
  const owner = await signUp();
  const trip = await createTrip(owner.cookie);
  const path = `/api/v1/trips/${trip.id}/budget`;
  return { owner, trip, path };
}

describe('trip budget', () => {
  it('saves the total and category limits, and every member reads them', async () => {
    const { owner, trip, path } = await setup();
    const mate = await signUp();
    await joinTrip(mate.cookie, trip.inviteCode);
    const saved = await api().put(path).set('Cookie', owner.cookie).send(plan);
    expect(saved.status).toBe(200);
    expect(saved.body.map((row: { category: string }) => row.category)).toEqual(['food', 'stay']);
    expect(saved.body[1]).toMatchObject({ category: 'stay', extra: 1500 });
    expect(saved.body[1].limit).toBeUndefined();
    const read = await api().get(path).set('Cookie', mate.cookie);
    expect(read.body).toEqual(saved.body);
    expect((await api().get(`/api/v1/trips/${trip.id}`).set('Cookie', mate.cookie)).body.budget).toBe(50000);
    const cleared = await api().put(path).set('Cookie', owner.cookie).send({ rows: [] });
    expect(cleared.body).toEqual([]);
    expect(
      (await api().get(`/api/v1/trips/${trip.id}`).set('Cookie', owner.cookie)).body.budget,
    ).toBeUndefined();
  });

  it('rejects bad amounts, unknown categories and the same category twice', async () => {
    const { owner, path } = await setup();
    const send = (body: object) => api().put(path).set('Cookie', owner.cookie).send(body);
    expect((await send({ rows: [{ category: 'food', limit: -1 }] })).status).toBe(400);
    expect((await send({ rows: [{ category: 'spa' }] })).status).toBe(400);
    expect((await send({ rows: [{ category: 'food' }, { category: 'food' }] })).status).toBe(400);
    expect((await send({ ...plan, colour: 'red' })).status).toBe(400);
  });

  it('needs a session and trip membership, and keeps viewers read-only', async () => {
    const { owner, trip, path } = await setup();
    expect((await api().get(path)).status).toBe(401);
    expect((await api().put(path).send(plan)).status).toBe(401);
    const stranger = await signUp();
    expect((await api().get(path).set('Cookie', stranger.cookie)).status).toBe(404);
    expect((await api().put(path).set('Cookie', stranger.cookie).send(plan)).status).toBe(404);
    const viewer = await signUp();
    await joinTrip(viewer.cookie, trip.inviteCode);
    const memberId = await memberIdOf(owner.cookie, trip.id, await userIdOf(viewer.cookie));
    await api()
      .patch(`/api/v1/trips/${trip.id}/members/${memberId}`)
      .set('Cookie', owner.cookie)
      .send({ role: 'viewer' });
    expect((await api().get(path).set('Cookie', viewer.cookie)).status).toBe(200);
    expect((await api().put(path).set('Cookie', viewer.cookie).send(plan)).status).toBe(403);
  });
});
