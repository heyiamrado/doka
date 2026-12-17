import { randomUUID } from 'node:crypto';

import pg from 'pg';
import { afterAll, describe, expect, it } from 'vitest';

import { api, createTrip, joinTrip, memberIdOf, sampleTrip, signUp, userIdOf } from './helpers.js';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

afterAll(() => pool.end());

const datesOf = async (tripId: string) => {
  const { rows } = await pool.query<{ date: string }>(
    "select to_char(date, 'YYYY-MM-DD') as date from days where trip_id = $1 order by date",
    [tripId],
  );
  return rows.map((row) => row.date);
};

async function asViewer(ownerCookie: string[], code: string, tripId: string) {
  const viewer = await signUp();
  await joinTrip(viewer.cookie, code);
  const memberId = await memberIdOf(ownerCookie, tripId, await userIdOf(viewer.cookie));
  await api()
    .patch(`/api/v1/trips/${tripId}/members/${memberId}`)
    .set('Cookie', ownerCookie)
    .send({ role: 'viewer' });
  return viewer.cookie;
}

describe('/api/v1/trips', () => {
  it('needs a session', async () => {
    expect((await api().get('/api/v1/trips')).status).toBe(401);
    expect((await api().post('/api/v1/trips').send(sampleTrip())).status).toBe(401);
  });

  it('creates a trip with its owner, guests and one day per date', async () => {
    const { cookie } = await signUp();
    const response = await api()
      .post('/api/v1/trips')
      .set('Cookie', cookie)
      .send(
        sampleTrip({
          budget: 150000,
          origin: { name: 'Phnom Penh', lat: 11.56, lng: 104.92 },
          guests: ['Dara'],
        }),
      );
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      name: 'Kampot by the river',
      status: 'planning',
      budget: 150000,
      origin: { name: 'Phnom Penh', lat: 11.56, lng: 104.92 },
    });
    expect(response.body.inviteCode).toMatch(/^[A-Z2-9]{6}$/);
    const members = await api().get(`/api/v1/trips/${response.body.id}/members`).set('Cookie', cookie);
    expect(members.body.map((member: { role: string; name: string }) => [member.role, member.name])).toEqual([
      ['owner', 'Jane Traveler'],
      ['editor', 'Dara'],
    ]);
    expect(await datesOf(response.body.id)).toEqual(['2027-01-10', '2027-01-11', '2027-01-12', '2027-01-13']);
  });

  it('is idempotent on a client id', async () => {
    const { cookie } = await signUp();
    const id = randomUUID();
    const first = await api().post('/api/v1/trips').set('Cookie', cookie).send(sampleTrip({ id }));
    const again = await api().post('/api/v1/trips').set('Cookie', cookie).send(sampleTrip({ id }));
    expect(again.status).toBe(201);
    expect(again.body).toEqual(first.body);
    const other = await signUp();
    const stolen = await api().post('/api/v1/trips').set('Cookie', other.cookie).send(sampleTrip({ id }));
    expect(stolen.status).toBe(409);
  });

  it('rejects bad dates, long trips and unknown fields', async () => {
    const { cookie } = await signUp();
    const send = (body: Record<string, unknown>) =>
      api().post('/api/v1/trips').set('Cookie', cookie).send(body);
    expect((await send(sampleTrip({ endDate: '2027-01-01' }))).status).toBe(400);
    expect((await send(sampleTrip({ endDate: '2027-06-01' }))).status).toBe(400);
    expect((await send(sampleTrip({ createdBy: randomUUID() }))).status).toBe(400);
    expect((await send(sampleTrip({ currency: 'usd' }))).body.code).toBe('validation_failed');
  });

  it('lists only my trips', async () => {
    const jane = await signUp();
    const dara = await signUp();
    const mine = await createTrip(jane.cookie);
    await createTrip(dara.cookie);
    const response = await api().get('/api/v1/trips').set('Cookie', jane.cookie);
    expect(response.body.map((trip: { id: string }) => trip.id)).toEqual([mine.id]);
  });

  it('hides a trip from non-members with 404', async () => {
    const owner = await signUp();
    const stranger = await signUp();
    const trip = await createTrip(owner.cookie);
    const as = stranger.cookie;
    expect((await api().get(`/api/v1/trips/${trip.id}`).set('Cookie', as)).status).toBe(404);
    expect(
      (await api().patch(`/api/v1/trips/${trip.id}`).set('Cookie', as).send({ name: 'Mine' })).status,
    ).toBe(404);
    expect((await api().delete(`/api/v1/trips/${trip.id}`).set('Cookie', as)).status).toBe(404);
    expect((await api().get(`/api/v1/trips/${trip.id}/members`).set('Cookie', as)).status).toBe(404);
    expect((await api().get('/api/v1/trips/not-a-uuid').set('Cookie', as)).status).toBe(404);
  });

  it('lets editors change the trip and resyncs days', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    const editor = await signUp();
    await joinTrip(editor.cookie, trip.inviteCode);
    const response = await api()
      .patch(`/api/v1/trips/${trip.id}`)
      .set('Cookie', editor.cookie)
      .send({ name: 'Kep and Kampot', endDate: '2027-01-11', status: 'active', budget: null });
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: 'Kep and Kampot', endDate: '2027-01-11', status: 'active' });
    expect(response.body.budget).toBeUndefined();
    expect(await datesOf(trip.id)).toEqual(['2027-01-10', '2027-01-11']);
  });

  it('rejects an update that ends before it starts', async () => {
    const { cookie } = await signUp();
    const trip = await createTrip(cookie);
    const response = await api()
      .patch(`/api/v1/trips/${trip.id}`)
      .set('Cookie', cookie)
      .send({ endDate: '2027-01-01' });
    expect(response.status).toBe(400);
    expect(response.body.code).toBe('invalid_dates');
  });

  it('keeps viewers read-only and lets only the owner delete', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    const viewer = await asViewer(owner.cookie, trip.inviteCode, trip.id);
    expect((await api().get(`/api/v1/trips/${trip.id}`).set('Cookie', viewer)).status).toBe(200);
    const edit = await api().patch(`/api/v1/trips/${trip.id}`).set('Cookie', viewer).send({ name: 'Nope' });
    expect(edit.status).toBe(403);
    expect(edit.body).toEqual({ error: 'Your role in this trip can’t do this', code: 'forbidden' });
    expect((await api().delete(`/api/v1/trips/${trip.id}`).set('Cookie', viewer)).status).toBe(403);
    expect((await api().delete(`/api/v1/trips/${trip.id}`).set('Cookie', owner.cookie)).status).toBe(204);
    expect((await api().get(`/api/v1/trips/${trip.id}`).set('Cookie', owner.cookie)).status).toBe(404);
    expect(await datesOf(trip.id)).toEqual([]);
  });
});
