import { request } from '@/lib/api/client';
import { AppError } from '@/lib/app-error';
import { newId } from '@/lib/ids';

import type { Member, Trip } from '../domain/types';
import { db } from '@/lib/local-db';

import { redated, statusFor } from '../domain/trip-status';
import { dropTrip, keepMembers, keepTrip } from './local-trip-repository';
import type { Invite, TripRepository } from './trip-repository';

const json = (method: string, body?: unknown) => ({
  method,
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

const remember = (trip: Trip) => keepTrip(trip);

const orNull = async <T>(load: Promise<T>) => {
  try {
    return await load;
  } catch (error) {
    if (error instanceof AppError && error.code === 'not-found') return null;
    throw error;
  }
};

const path = (tripId: string) => `/api/v1/trips/${tripId}`;

export const apiTrips: TripRepository = {
  async list() {
    const trips = await request<Trip[]>('/api/v1/trips');
    return trips.map(remember);
  },

  async get(id) {
    return remember(await request<Trip>(path(id)));
  },

  findByCode(code) {
    return orNull(request<Invite>(`/api/v1/invites/${encodeURIComponent(code.trim().toUpperCase())}`));
  },

  async create(_userId, input) {
    const body = { ...input, id: newId(), status: statusFor(input.startDate) };
    return remember(await request<Trip>('/api/v1/trips', json('POST', body)));
  },

  async update(id, changes) {
    const status = db.getState().trips[id]?.status;
    const body = { ...changes, ...(status ? redated(status, changes.startDate) : {}) };
    return remember(await request<Trip>(path(id), json('PATCH', body)));
  },

  async setStatus(id, status) {
    return remember(await request<Trip>(path(id), json('PATCH', { status })));
  },

  async newInviteCode(id) {
    return remember(await request<Trip>(`${path(id)}/invite-code`, json('POST')));
  },

  async remove(id) {
    await request<void>(path(id), json('DELETE'));
    dropTrip(id);
  },

  async members(tripId) {
    const members = await request<Member[]>(`${path(tripId)}/members`);
    keepMembers(tripId, members);
    return members;
  },

  async join(code) {
    const trip = await request<Trip>(
      `/api/v1/invites/${encodeURIComponent(code.trim().toUpperCase())}/join`,
      json('POST'),
    );
    return remember(trip);
  },

  addGuest(tripId, name) {
    return request<Member>(`${path(tripId)}/members`, json('POST', { name }));
  },

  async setRole(tripId, memberId, role) {
    await request<Member>(`${path(tripId)}/members/${memberId}`, json('PATCH', { role }));
  },

  async removeMember(tripId, memberId) {
    await request<void>(`${path(tripId)}/members/${memberId}`, json('DELETE'));
  },
};
