import { describe, expect, it } from 'vitest';

import { api, client, createTrip, joinTrip, sampleTrip, signUp } from './helpers.js';

describe('/api/v1/invites/:code', () => {
  it('needs a session', async () => {
    expect((await api().get('/api/v1/invites/ABCDE23456').set(client())).status).toBe(401);
    expect((await api().post('/api/v1/invites/ABCDE23456/join').set(client())).status).toBe(401);
  });

  it('previews a trip by code without its budget or starting point', async () => {
    const owner = await signUp();
    const trip = await createTrip(
      owner.cookie,
      sampleTrip({ budget: 90000, origin: { name: 'Home', lat: 11.5, lng: 104.9 } }),
    );
    const guest = await signUp();
    const response = await api()
      .get(`/api/v1/invites/${trip.inviteCode.slice(0, 5).toLowerCase()}-${trip.inviteCode.slice(5)}`)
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
    expect((await api().get('/api/v1/invites/ZZZZZZZZZZ').set(client()).set('Cookie', cookie)).status).toBe(
      404,
    );
    expect((await api().get('/api/v1/invites/AB-12').set(client()).set('Cookie', cookie)).status).toBe(400);
  });

  it('stops an account after 10 wrong codes in an hour, from any address', async () => {
    const { cookie } = await signUp();
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await api().get(`/api/v1/invites/${trip.inviteCode}`).set(client()).set('Cookie', cookie);
    }
    const wrong = [];
    for (let attempt = 0; attempt < 11; attempt += 1) {
      wrong.push((await api().get('/api/v1/invites/ZZZZZZZZZZ').set(client()).set('Cookie', cookie)).status);
    }
    expect(wrong.slice(0, 10).every((status) => status === 404)).toBe(true);
    expect(wrong[10]).toBe(429);
    const other = await signUp();
    expect(
      (await api().get('/api/v1/invites/ZZZZZZZZZZ').set(client()).set('Cookie', other.cookie)).status,
    ).toBe(404);
  });

  it('lets only the owner replace a leaked code; the old one stops working', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    const editor = await signUp();
    await joinTrip(editor.cookie, trip.inviteCode);
    const path = `/api/v1/trips/${trip.id}/invite-code`;
    expect((await api().post(path).set('Cookie', editor.cookie)).status).toBe(403);
    const renewed = await api().post(path).set('Cookie', owner.cookie);
    expect(renewed.status).toBe(200);
    expect(renewed.body.inviteCode).not.toBe(trip.inviteCode);
    const stranger = await signUp();
    expect((await joinTrip(stranger.cookie, trip.inviteCode)).status).toBe(404);
    expect((await joinTrip(stranger.cookie, renewed.body.inviteCode)).status).toBe(200);
  });
});
