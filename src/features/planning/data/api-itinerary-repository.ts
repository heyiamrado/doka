import { request } from '@/lib/api/client';
import { newId } from '@/lib/ids';

import type { Day, Stop } from '../domain/types';
import type { ItineraryRepository } from './itinerary-repository';
import { keepDays, keepStop, keepStops, localItinerary } from './local-itinerary-repository';

const json = (method: string, body?: unknown) => ({
  method,
  ...(body === undefined ? {} : { body: JSON.stringify(body) }),
});

const path = (tripId: string) => `/api/v1/trips/${tripId}`;

const cleared = ['time', 'notes', 'visit'];

export const apiItinerary: ItineraryRepository = {
  async days(tripId) {
    return keepDays(tripId, await request<Day[]>(`${path(tripId)}/days`));
  },

  async stops(tripId) {
    return keepStops(tripId, await request<Stop[]>(`${path(tripId)}/stops`));
  },

  places: localItinerary.places,

  async addStop(tripId, input) {
    return keepStop(await request<Stop>(`${path(tripId)}/stops`, json('POST', { id: newId(), ...input })));
  },

  async updateStop(tripId, id, changes) {
    const body = Object.fromEntries(
      Object.entries(changes).map(([key, value]) => [key, value ?? (cleared.includes(key) ? null : value)]),
    );
    return keepStop(await request<Stop>(`${path(tripId)}/stops/${id}`, json('PATCH', body)));
  },

  async removeStop(tripId, id) {
    const stop = await request<Stop>(`${path(tripId)}/stops/${id}`, json('DELETE'));
    await localItinerary.removeStop(tripId, id).catch(() => stop);
    return stop;
  },

  async restoreStop({ id, tripId, ...stop }) {
    return keepStop(await request<Stop>(`${path(tripId)}/stops/${id}`, json('PUT', stop)));
  },

  async reorder(tripId, dayId, ids) {
    await request(`${path(tripId)}/days/${dayId}/order`, json('PUT', { ids }));
    await localItinerary.reorder(tripId, dayId, ids);
  },
};
