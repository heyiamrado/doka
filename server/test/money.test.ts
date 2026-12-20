import { randomUUID } from 'node:crypto';

import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { api, createTrip, joinTrip, memberIdOf, signUp, userIdOf } from './helpers.js';

async function setup() {
  const owner = await signUp();
  const trip = await createTrip(owner.cookie);
  const mate = await signUp();
  await joinTrip(mate.cookie, trip.inviteCode);
  const me = await memberIdOf(owner.cookie, trip.id, await userIdOf(owner.cookie));
  const friend = await memberIdOf(owner.cookie, trip.id, await userIdOf(mate.cookie));
  return { owner, mate, trip, me, friend, base: `/api/v1/trips/${trip.id}` };
}

const dinner = (me: string, friend: string, changes: object = {}) => ({
  title: 'Crab dinner',
  category: 'food',
  amount: 2500,
  currency: 'USD',
  rate: 1,
  baseAmount: 2500,
  paidBy: me,
  spentAt: '2027-01-10T19:30:00',
  splitMethod: 'equal',
  shares: [
    { id: randomUUID(), memberId: me, amount: 1250 },
    { id: randomUUID(), memberId: friend, amount: 1250 },
  ],
  updatedAt: '2027-01-10T19:31:00.000Z',
  ...changes,
});

describe('trip expenses', () => {
  it('saves an expense with its shares once per id, and every member reads it', async () => {
    const { owner, mate, me, friend, base } = await setup();
    const id = randomUUID();
    const body = dinner(me, friend);
    const first = await api().put(`${base}/expenses/${id}`).set('Cookie', owner.cookie).send(body);
    expect(first.status).toBe(200);
    expect(first.body).toMatchObject({ id, title: 'Crab dinner', baseAmount: 2500, paidBy: me });
    expect(first.body.shares).toHaveLength(2);
    expect(first.body.spentAt).toBe('2027-01-10T19:30:00');
    expect((await api().put(`${base}/expenses/${id}`).set('Cookie', owner.cookie).send(body)).status).toBe(
      200,
    );
    const listed = await api().get(`${base}/expenses`).set('Cookie', mate.cookie);
    expect(listed.body).toHaveLength(1);
    expect(listed.body[0].shares.map((item: { amount: number }) => item.amount)).toEqual([1250, 1250]);
  });

  it('keeps the newer edit when an older one arrives late', async () => {
    const { owner, me, friend, base } = await setup();
    const id = randomUUID();
    const path = `${base}/expenses/${id}`;
    const newer = dinner(me, friend, { title: 'Newer', updatedAt: '2027-01-11T10:00:00.000Z' });
    await api().put(path).set('Cookie', owner.cookie).send(newer);
    const late = await api()
      .put(path)
      .set('Cookie', owner.cookie)
      .send(dinner(me, friend, { title: 'Older' }));
    expect(late.status).toBe(200);
    expect(late.body.title).toBe('Newer');
  });

  it('rejects shares that do not add up, strangers, and bad fields', async () => {
    const { owner, me, friend, base } = await setup();
    const send = (body: object) =>
      api().put(`${base}/expenses/${randomUUID()}`).set('Cookie', owner.cookie).send(body);
    const uneven = await send(dinner(me, friend, { baseAmount: 3000 }));
    expect(uneven.status).toBe(422);
    expect(uneven.body.code).toBe('shares_do_not_sum');
    const outsider = await send(dinner(me, randomUUID()));
    expect(outsider.status).toBe(422);
    expect(outsider.body.code).toBe('not_a_member');
    expect((await send(dinner(me, friend, { amount: 0 }))).status).toBe(400);
    expect((await send(dinner(me, friend, { currency: 'usd' }))).status).toBe(400);
    expect((await send(dinner(me, friend, { spentAt: 'yesterday' }))).status).toBe(400);
    expect((await send({ ...dinner(me, friend), tip: 1 })).status).toBe(400);
  });

  it('won’t let an expense id from another trip be overwritten', async () => {
    const one = await setup();
    const two = await setup();
    const id = randomUUID();
    await api()
      .put(`${one.base}/expenses/${id}`)
      .set('Cookie', one.owner.cookie)
      .send(dinner(one.me, one.friend));
    const later = { updatedAt: '2028-01-01T00:00:00.000Z' };
    const clash = await api()
      .put(`${two.base}/expenses/${id}`)
      .set('Cookie', two.owner.cookie)
      .send(dinner(two.me, two.friend, later));
    expect(clash.status).toBe(409);
    expect((await api().get(`${one.base}/expenses`).set('Cookie', one.owner.cookie)).body[0].paidBy).toBe(
      one.me,
    );
  });

  it('deletes an expense, and deleting it again is fine', async () => {
    const { owner, me, friend, base } = await setup();
    const id = randomUUID();
    await api().put(`${base}/expenses/${id}`).set('Cookie', owner.cookie).send(dinner(me, friend));
    expect((await api().delete(`${base}/expenses/${id}`).set('Cookie', owner.cookie)).status).toBe(204);
    expect((await api().delete(`${base}/expenses/${id}`).set('Cookie', owner.cookie)).status).toBe(204);
    expect((await api().get(`${base}/expenses`).set('Cookie', owner.cookie)).body).toEqual([]);
  });

  it('needs a session and membership, and keeps viewers read-only', async () => {
    const { owner, trip, me, friend, base } = await setup();
    const path = `${base}/expenses/${randomUUID()}`;
    expect((await api().get(`${base}/expenses`)).status).toBe(401);
    expect((await api().put(path).send(dinner(me, friend))).status).toBe(401);
    const stranger = await signUp();
    expect((await api().get(`${base}/expenses`).set('Cookie', stranger.cookie)).status).toBe(404);
    expect((await api().put(path).set('Cookie', stranger.cookie).send(dinner(me, friend))).status).toBe(404);
    expect((await api().delete(path).set('Cookie', stranger.cookie)).status).toBe(404);
    const viewer = await signUp();
    await joinTrip(viewer.cookie, trip.inviteCode);
    const viewerId = await memberIdOf(owner.cookie, trip.id, await userIdOf(viewer.cookie));
    await api()
      .patch(`/api/v1/trips/${trip.id}/members/${viewerId}`)
      .set('Cookie', owner.cookie)
      .send({ role: 'viewer' });
    expect((await api().get(`${base}/expenses`).set('Cookie', viewer.cookie)).status).toBe(200);
    expect((await api().put(path).set('Cookie', viewer.cookie).send(dinner(me, friend))).status).toBe(403);
  });

  it('keeps a traveler with expenses in the trip', async () => {
    const { owner, trip, me, friend, base } = await setup();
    await api().put(`${base}/expenses/${randomUUID()}`).set('Cookie', owner.cookie).send(dinner(me, friend));
    const removed = await api()
      .delete(`/api/v1/trips/${trip.id}/members/${friend}`)
      .set('Cookie', owner.cookie);
    expect(removed.status).toBe(409);
    expect(removed.body.code).toBe('member_has_money');
  });
});

describe('trip settlements', () => {
  it('records a payment once per id and lists it for the trip', async () => {
    const { owner, mate, me, friend, base } = await setup();
    const id = randomUUID();
    const body = { from: friend, to: me, amount: 1250, settledAt: '2027-01-12T08:00:00.000Z' };
    const saved = await api().put(`${base}/settlements/${id}`).set('Cookie', mate.cookie).send(body);
    expect(saved.status).toBe(200);
    expect(saved.body).toMatchObject({ id, from: friend, to: me, amount: 1250 });
    await api().put(`${base}/settlements/${id}`).set('Cookie', mate.cookie).send(body);
    expect((await api().get(`${base}/settlements`).set('Cookie', owner.cookie)).body).toHaveLength(1);
  });

  it('rejects paying yourself, strangers and bad amounts', async () => {
    const { owner, me, friend, base } = await setup();
    const send = (body: object) =>
      api().put(`${base}/settlements/${randomUUID()}`).set('Cookie', owner.cookie).send(body);
    const settledAt = '2027-01-12T08:00:00.000Z';
    expect((await send({ from: me, to: me, amount: 100, settledAt })).status).toBe(400);
    expect((await send({ from: friend, to: me, amount: -1, settledAt })).status).toBe(400);
    expect((await send({ from: randomUUID(), to: me, amount: 100, settledAt })).status).toBe(422);
  });

  it('needs a session and membership', async () => {
    const { me, friend, base } = await setup();
    const body = { from: friend, to: me, amount: 100, settledAt: '2027-01-12T08:00:00.000Z' };
    expect((await api().get(`${base}/settlements`)).status).toBe(401);
    const stranger = await signUp();
    expect((await api().get(`${base}/settlements`).set('Cookie', stranger.cookie)).status).toBe(404);
    const put = await api()
      .put(`${base}/settlements/${randomUUID()}`)
      .set('Cookie', stranger.cookie)
      .send(body);
    expect(put.status).toBe(404);
  });
});

const receipt = () =>
  sharp({ create: { width: 3000, height: 4000, channels: 3, background: '#ffffff' } })
    .jpeg()
    .toBuffer();

const download = async (url: string) => {
  const response = await fetch(url);
  return { status: response.status, body: Buffer.from(await response.arrayBuffer()) };
};

describe('receipt photos', () => {
  it('stores a smaller private copy, links it on the expense, and replaces it', async () => {
    const { owner, mate, me, friend, base } = await setup();
    const id = randomUUID();
    await api().put(`${base}/expenses/${id}`).set('Cookie', owner.cookie).send(dinner(me, friend));
    const path = `${base}/expenses/${id}/receipt`;
    const first = await api()
      .post(path)
      .set('Cookie', owner.cookie)
      .attach('receipt', await receipt(), 'r.jpg');
    expect(first.status).toBe(200);
    expect(first.body.receipt).toContain('X-Amz-Expires=3600');
    const { status, body } = await download(first.body.receipt);
    expect(status).toBe(200);
    expect(await sharp(body).metadata()).toMatchObject({ format: 'webp', width: 1200, height: 1600 });
    const listed = await api().get(`${base}/expenses`).set('Cookie', mate.cookie);
    expect(listed.body[0].receipt).toContain('receipts/');
    await api()
      .post(path)
      .set('Cookie', owner.cookie)
      .attach('receipt', await receipt(), 'r.jpg');
    expect((await download(first.body.receipt)).status).toBe(404);
  });

  it('removes the photo with the receipt, with the expense, and with the trip', async () => {
    const { owner, trip, me, friend, base } = await setup();
    const add = async () => {
      const id = randomUUID();
      await api().put(`${base}/expenses/${id}`).set('Cookie', owner.cookie).send(dinner(me, friend));
      const sent = await api()
        .post(`${base}/expenses/${id}/receipt`)
        .set('Cookie', owner.cookie)
        .attach('receipt', await receipt(), 'r.jpg');
      return { id, url: sent.body.receipt as string };
    };
    const one = await add();
    const cleared = await api().delete(`${base}/expenses/${one.id}/receipt`).set('Cookie', owner.cookie);
    expect(cleared.status).toBe(200);
    expect(cleared.body.receipt).toBeUndefined();
    expect((await download(one.url)).status).toBe(404);
    const two = await add();
    await api().delete(`${base}/expenses/${two.id}`).set('Cookie', owner.cookie);
    expect((await download(two.url)).status).toBe(404);
    const three = await add();
    const gone = await api().delete(`/api/v1/trips/${trip.id}`).set('Cookie', owner.cookie);
    expect(gone.status).toBe(204);
    expect((await download(three.url)).status).toBe(404);
  });

  it('rejects non-images, unknown expenses, strangers and viewers', async () => {
    const { owner, trip, me, friend, base } = await setup();
    const id = randomUUID();
    const path = `${base}/expenses/${id}/receipt`;
    const fake = await api()
      .post(path)
      .set('Cookie', owner.cookie)
      .attach('receipt', Buffer.from('not a photo'), { filename: 'r.jpg', contentType: 'image/jpeg' });
    expect(fake.status).toBe(415);
    const missing = await api()
      .post(path)
      .set('Cookie', owner.cookie)
      .attach('receipt', await receipt(), 'r.jpg');
    expect(missing.status).toBe(404);
    await api().put(`${base}/expenses/${id}`).set('Cookie', owner.cookie).send(dinner(me, friend));
    expect(
      (
        await api()
          .post(path)
          .attach('receipt', await receipt(), 'r.jpg')
      ).status,
    ).toBe(401);
    const stranger = await signUp();
    const outside = await api()
      .post(path)
      .set('Cookie', stranger.cookie)
      .attach('receipt', await receipt(), 'r.jpg');
    expect(outside.status).toBe(404);
    const viewer = await signUp();
    await joinTrip(viewer.cookie, trip.inviteCode);
    const viewerId = await memberIdOf(owner.cookie, trip.id, await userIdOf(viewer.cookie));
    await api()
      .patch(`/api/v1/trips/${trip.id}/members/${viewerId}`)
      .set('Cookie', owner.cookie)
      .send({ role: 'viewer' });
    const read = await api()
      .post(path)
      .set('Cookie', viewer.cookie)
      .attach('receipt', await receipt(), 'r.jpg');
    expect(read.status).toBe(403);
  });
});
