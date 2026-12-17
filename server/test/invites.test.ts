import { describe, expect, it } from 'vitest';

import { api, client, createTrip, joinTrip, sampleTrip, signUp } from './helpers.js';

describe('/api/v1/invites/:code', () => {
  it('needs a session', async () => {
    expect((await api().get('/api/v1/invites/ABC234').set(client())).status).toBe(401);
    expect((await api().post('/api/v1/invites/ABC234/join').set(client())).status).toBe(401);
  });

  it('previews a trip by code without its budget or starting point', async () => {
    const owner = await signUp();
    const trip = await createTrip(
      owner.cookie,
      sampleTrip({ budget: 90000, origin: { name: 'Home', lat: 11.5, lng: 104.9 } }),
    );
    const guest = await signUp();
    const response = await api()
      .get(`/api/v1/invites/${trip.inviteCode.toLowerCase()}`)
      .set(client())
      .set('Cookie', guest.cookie);
    expect(response.status).toBe(200);
    expect(response.body.trip).toMatchObject({ id: trip.id, name: 'Kampot by the river' });
    expect(response.body.trip.budget).toBeUndefined();
    expect(response.body.trip.origin).toBeUndefined();
    expect(response.body.members).toHaveLength(1);
    expect(response.body.members[0]).toMatchObject({ name: 'Jane Traveler', role: 'owner' });
  });

  it('joins as an editor once, however often it is called', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    const friend = await signUp();
    expect((await joinTrip(friend.cookie, trip.inviteCode)).body).toMatchObject({ id: trip.id });
    expect((await joinTrip(friend.cookie, trip.inviteCode)).status).toBe(200);
    const members = await api().get(`/api/v1/trips/${trip.id}/members`).set('Cookie', friend.cookie);
    expect(members.body.map((member: { role: string }) => member.role)).toEqual(['owner', 'editor']);
  });

  it('answers 404 for an unknown code and 400 for a malformed one', async () => {
    const { cookie } = await signUp();
    expect((await api().get('/api/v1/invites/ZZZZZZ').set(client()).set('Cookie', cookie)).status).toBe(404);
    expect((await api().get('/api/v1/invites/AB-12').set(client()).set('Cookie', cookie)).status).toBe(400);
  });

  it('limits code guessing per address', async () => {
    const { cookie } = await signUp();
    const headers = client('10.0.0.9');
    const tries = await Promise.all(
      Array.from({ length: 31 }, () =>
        api().get('/api/v1/invites/ZZZZZZ').set(headers).set('Cookie', cookie),
      ),
    );
    expect(tries.map((response) => response.status)).toContain(429);
  });
});
