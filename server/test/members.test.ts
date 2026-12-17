import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { api, createTrip, joinTrip, memberIdOf, signUp, userIdOf } from './helpers.js';

describe('/api/v1/trips/:tripId/members', () => {
  it('needs a session', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    expect((await api().get(`/api/v1/trips/${trip.id}/members`)).status).toBe(401);
  });

  it('adds a guest and validates the name', async () => {
    const { cookie } = await signUp();
    const trip = await createTrip(cookie);
    const response = await api()
      .post(`/api/v1/trips/${trip.id}/members`)
      .set('Cookie', cookie)
      .send({ name: ' Mina ' });
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ name: 'Mina', role: 'editor', tripId: trip.id });
    expect(response.body.userId).toBeUndefined();
    const empty = await api()
      .post(`/api/v1/trips/${trip.id}/members`)
      .set('Cookie', cookie)
      .send({ name: '' });
    expect(empty.status).toBe(400);
  });

  it('lets the owner change roles and remove members, never the owner', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    const friend = await signUp();
    await joinTrip(friend.cookie, trip.inviteCode);
    const friendId = await memberIdOf(owner.cookie, trip.id, await userIdOf(friend.cookie));
    const ownerId = await memberIdOf(owner.cookie, trip.id, await userIdOf(owner.cookie));
    const path = `/api/v1/trips/${trip.id}/members`;

    const viewer = await api()
      .patch(`${path}/${friendId}`)
      .set('Cookie', owner.cookie)
      .send({ role: 'viewer' });
    expect(viewer.status).toBe(200);
    expect(viewer.body).toMatchObject({ id: friendId, role: 'viewer' });

    expect(
      (await api().patch(`${path}/${friendId}`).set('Cookie', owner.cookie).send({ role: 'owner' })).status,
    ).toBe(400);
    const locked = await api()
      .patch(`${path}/${ownerId}`)
      .set('Cookie', owner.cookie)
      .send({ role: 'viewer' });
    expect(locked.status).toBe(403);
    expect(locked.body.code).toBe('owner_locked');
    expect((await api().delete(`${path}/${ownerId}`).set('Cookie', owner.cookie)).status).toBe(403);

    expect((await api().delete(`${path}/${friendId}`).set('Cookie', owner.cookie)).status).toBe(204);
    expect((await api().get(`/api/v1/trips/${trip.id}`).set('Cookie', friend.cookie)).status).toBe(404);
  });

  it('keeps role changes to the owner and hides other trips’ members', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    const editor = await signUp();
    await joinTrip(editor.cookie, trip.inviteCode);
    const editorId = await memberIdOf(owner.cookie, trip.id, await userIdOf(editor.cookie));
    const path = `/api/v1/trips/${trip.id}/members/${editorId}`;
    expect((await api().patch(path).set('Cookie', editor.cookie).send({ role: 'viewer' })).status).toBe(403);
    expect((await api().delete(path).set('Cookie', editor.cookie)).status).toBe(403);

    const other = await createTrip(owner.cookie);
    const wrongTrip = `/api/v1/trips/${other.id}/members/${editorId}`;
    expect((await api().delete(wrongTrip).set('Cookie', owner.cookie)).status).toBe(404);

    const stranger = await signUp();
    expect(
      (
        await api()
          .post(`/api/v1/trips/${trip.id}/members`)
          .set('Cookie', stranger.cookie)
          .send({ name: 'X' })
      ).status,
    ).toBe(404);
  });

  it('shows each traveller’s profile photo', async () => {
    const owner = await signUp();
    const image = await sharp({ create: { width: 64, height: 64, channels: 3, background: '#2A5CF2' } })
      .png()
      .toBuffer();
    await api().post('/api/v1/me/avatar').set('Cookie', owner.cookie).attach('avatar', image, 'me.png');
    const trip = await createTrip(owner.cookie, {
      name: 'Kep',
      destination: 'Kep',
      startDate: '2027-02-01',
      endDate: '2027-02-02',
      currency: 'USD',
      guests: ['Mina'],
    });
    const response = await api().get(`/api/v1/trips/${trip.id}/members`).set('Cookie', owner.cookie);
    const [me, guest] = response.body as { photo?: string }[];
    expect(me?.photo).toMatch(/^http.*avatars\/.*\.webp\?/);
    expect(guest?.photo).toBeUndefined();
  });
});
