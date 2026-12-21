import { randomUUID } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { api, createTrip, joinTrip, sampleTrip, signUp } from './helpers.js';

async function setup() {
  const owner = await signUp();
  const trip = await createTrip(owner.cookie, sampleTrip());
  const base = `/api/v1/trips/${trip.id}`;
  const days = (await api().get(`${base}/days`).set('Cookie', owner.cookie)).body as { id: string }[];
  return { owner, trip, base, dayId: days[0]?.id ?? '' };
}

const started = '2027-01-10T01:00:00.000Z';

const pointsAt = (minutes: number[]) =>
  minutes.map((minute) => ({
    lat: 10.61 + minute / 1000,
    lng: 104.18,
    at: new Date(Date.parse(started) + minute * 60_000).toISOString(),
  }));

describe('day recordings', () => {
  it('saves a recording, appends points once each and ends it', async () => {
    const { owner, base, dayId } = await setup();
    const id = randomUUID();
    const url = `${base}/sessions/${id}`;
    const saved = await api()
      .put(url)
      .set('Cookie', owner.cookie)
      .send({ dayId, status: 'active', startedAt: started });
    expect(saved.status).toBe(200);
    expect(saved.body).toMatchObject({ id, dayId, status: 'active', startedAt: started });
    expect(
      (
        await api()
          .post(`${url}/points`)
          .set('Cookie', owner.cookie)
          .send({ points: pointsAt([1, 2]) })
      ).status,
    ).toBe(204);
    const again = { points: [...pointsAt([2, 3]), { ...pointsAt([4])[0], gap: true }] };
    expect((await api().post(`${url}/points`).set('Cookie', owner.cookie).send(again)).status).toBe(204);
    const track = (await api().get(`${url}/points`).set('Cookie', owner.cookie)).body as {
      at: string;
      gap?: boolean;
    }[];
    expect(track.map((point) => point.at)).toEqual(pointsAt([1, 2, 3, 4]).map((point) => point.at));
    expect(track.at(-1)?.gap).toBe(true);
    expect(track[0]).not.toHaveProperty('gap');
    const ended = '2027-01-10T09:00:00.000Z';
    await api()
      .put(url)
      .set('Cookie', owner.cookie)
      .send({ dayId, status: 'ended', startedAt: started, endedAt: ended });
    const list = (await api().get(`${base}/sessions`).set('Cookie', owner.cookie)).body as unknown[];
    expect(list).toEqual([expect.objectContaining({ id, status: 'ended', endedAt: ended })]);
  });

  it('checks the body and the day', async () => {
    const { owner, base, dayId } = await setup();
    const url = `${base}/sessions/${randomUUID()}`;
    expect(
      (
        await api()
          .put(url)
          .set('Cookie', owner.cookie)
          .send({ dayId, status: 'walking', startedAt: started })
      ).status,
    ).toBe(400);
    expect(
      (
        await api()
          .put(url)
          .set('Cookie', owner.cookie)
          .send({ dayId, status: 'active', startedAt: started, extra: 1 })
      ).status,
    ).toBe(400);
    const other = await setup();
    const wrongDay = await api()
      .put(url)
      .set('Cookie', owner.cookie)
      .send({ dayId: other.dayId, status: 'active', startedAt: started });
    expect(wrongDay.status).toBe(422);
    expect(wrongDay.body.code).toBe('unknown_day');
    expect((await api().post(`${url}/points`).set('Cookie', owner.cookie).send({ points: [] })).status).toBe(
      400,
    );
    expect(
      (
        await api()
          .post(`${url}/points`)
          .set('Cookie', owner.cookie)
          .send({ points: pointsAt([1]) })
      ).status,
    ).toBe(404);
  });

  it('needs a session and membership; a track is private to its owner', async () => {
    const { owner, trip, base, dayId } = await setup();
    const id = randomUUID();
    const url = `${base}/sessions/${id}`;
    const body = { dayId, status: 'active', startedAt: started };
    expect((await api().get(`${base}/sessions`)).status).toBe(401);
    expect((await api().put(url).send(body)).status).toBe(401);
    expect(
      (
        await api()
          .post(`${url}/points`)
          .send({ points: pointsAt([1]) })
      ).status,
    ).toBe(401);
    const stranger = await signUp();
    expect((await api().get(`${base}/sessions`).set('Cookie', stranger.cookie)).status).toBe(404);
    expect((await api().put(url).set('Cookie', stranger.cookie).send(body)).status).toBe(404);
    expect((await api().get(`${url}/points`).set('Cookie', stranger.cookie)).status).toBe(404);
    await api().put(url).set('Cookie', owner.cookie).send(body);
    await api()
      .post(`${url}/points`)
      .set('Cookie', owner.cookie)
      .send({ points: pointsAt([1]) });
    const mate = await signUp();
    await joinTrip(mate.cookie, trip.inviteCode);
    expect((await api().get(`${base}/sessions`).set('Cookie', mate.cookie)).body).toEqual([]);
    expect((await api().get(`${url}/points`).set('Cookie', mate.cookie)).status).toBe(404);
    expect(
      (
        await api()
          .post(`${url}/points`)
          .set('Cookie', mate.cookie)
          .send({ points: pointsAt([2]) })
      ).status,
    ).toBe(404);
    const taken = await api().put(url).set('Cookie', mate.cookie).send(body);
    expect(taken.status).toBe(409);
    expect(taken.body.code).toBe('id_taken');
  });
});
