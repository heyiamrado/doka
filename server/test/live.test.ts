import type { AddressInfo } from 'node:net';

import { io as connect, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { startServer } from '../src/server.js';
import { api, createTrip, joinTrip, memberIdOf, signUp, userIdOf } from './helpers.js';

let url = '';
let stop: () => Promise<void>;
const sockets: Socket[] = [];

beforeAll(async () => {
  const { server, live } = startServer(0);
  await new Promise((resolve) => server.once('listening', resolve));
  url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  stop = async () => {
    sockets.forEach((socket) => socket.disconnect());
    await live.close();
  };
});

afterAll(() => stop());

const open = (cookie: string[] = []) => {
  const socket = connect(url, {
    path: '/live',
    transports: ['websocket'],
    extraHeaders: { Cookie: cookie.map((item) => item.split(';')[0]).join('; ') },
    reconnection: false,
  });
  sockets.push(socket);
  return socket;
};

const watch = (socket: Socket, tripId: string) =>
  new Promise<boolean>((resolve) => socket.emit('watch', tripId, resolve));

const next = (socket: Socket) =>
  new Promise<{ tripId: string; topic: string }>((resolve) => socket.once('changed', resolve));

describe('live trip updates', () => {
  it('refuses a socket without a session', async () => {
    const socket = open();
    const error = await new Promise<Error>((resolve) => socket.once('connect_error', resolve));
    expect(error.message).toBe('unauthenticated');
  });

  it('tells members within the same moment that the plan changed', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    const friend = await signUp();
    await joinTrip(friend.cookie, trip.inviteCode);
    const socket = open(owner.cookie);
    expect(await watch(socket, trip.id)).toBe(true);

    const days = (await api().get(`/api/v1/trips/${trip.id}/days`).set('Cookie', friend.cookie)).body as {
      id: string;
    }[];
    const heard = next(socket);
    const started = Date.now();
    await api()
      .post(`/api/v1/trips/${trip.id}/stops`)
      .set('Cookie', friend.cookie)
      .send({ dayId: days[0]?.id, placeId: 'place-kep' });
    expect(await heard).toEqual({ tripId: trip.id, topic: 'itinerary' });
    expect(Date.now() - started).toBeLessThan(2000);
  });

  it('lets a second account join by the invite link and see the owner change the plan within 2 s', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    const newcomer = await signUp();
    const invite = await api().get(`/api/v1/invites/${trip.inviteCode}`).set('Cookie', newcomer.cookie);
    expect(invite.body.trip.id).toBe(trip.id);
    await joinTrip(newcomer.cookie, trip.inviteCode);
    const socket = open(newcomer.cookie);
    expect(await watch(socket, trip.id)).toBe(true);
    const days = (await api().get(`/api/v1/trips/${trip.id}/days`).set('Cookie', owner.cookie)).body as {
      id: string;
    }[];
    const heard = next(socket);
    const started = Date.now();
    const added = await api()
      .post(`/api/v1/trips/${trip.id}/stops`)
      .set('Cookie', owner.cookie)
      .send({ dayId: days[0]?.id, placeId: 'place-kep' });
    expect(await heard).toEqual({ tripId: trip.id, topic: 'itinerary' });
    const stops = (await api().get(`/api/v1/trips/${trip.id}/stops`).set('Cookie', newcomer.cookie)).body as {
      id: string;
    }[];
    expect(Date.now() - started).toBeLessThan(2000);
    expect(stops.map((item) => item.id)).toContain(added.body.id);
    const budget = next(socket);
    await api()
      .put(`/api/v1/trips/${trip.id}/budget`)
      .set('Cookie', owner.cookie)
      .send({ total: 30000, rows: [] });
    expect((await budget).topic).toBe('budget');
  });

  it('announces joins and keeps strangers out of the room', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    const watcher = open(owner.cookie);
    await watch(watcher, trip.id);
    const stranger = await signUp();
    const outsider = open(stranger.cookie);
    expect(await watch(outsider, trip.id)).toBe(false);
    let leaked = false;
    outsider.on('changed', () => {
      leaked = true;
    });
    const heard = next(watcher);
    await joinTrip((await signUp()).cookie, trip.inviteCode);
    expect((await heard).topic).toBe('members');
    await api().patch(`/api/v1/trips/${trip.id}`).set('Cookie', owner.cookie).send({ name: 'Renamed' });
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(leaked).toBe(false);
  });

  it('stops telling a member once they are removed', async () => {
    const owner = await signUp();
    const trip = await createTrip(owner.cookie);
    const friend = await signUp();
    await joinTrip(friend.cookie, trip.inviteCode);
    const watcher = open(owner.cookie);
    await watch(watcher, trip.id);
    const former = open(friend.cookie);
    expect(await watch(former, trip.id)).toBe(true);
    const memberId = await memberIdOf(owner.cookie, trip.id, await userIdOf(friend.cookie));
    const left = next(watcher);
    const removed = await api()
      .delete(`/api/v1/trips/${trip.id}/members/${memberId}`)
      .set('Cookie', owner.cookie);
    expect(removed.status).toBe(204);
    expect((await left).topic).toBe('members');
    let leaked = false;
    former.on('changed', () => {
      leaked = true;
    });
    const heard = next(watcher);
    await api().patch(`/api/v1/trips/${trip.id}`).set('Cookie', owner.cookie).send({ name: 'Just us' });
    expect((await heard).topic).toBe('trip');
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(leaked).toBe(false);
  });
});
