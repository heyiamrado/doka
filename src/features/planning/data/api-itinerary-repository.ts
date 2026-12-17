import { request } from '@/lib/api/client';
import { newId } from '@/lib/ids';

import type { Day, Place, PlaceSuggestion, Stop } from '../domain/types';
import type { ItineraryRepository } from './itinerary-repository';
import { keepDays, keepPlaces, keepStop, keepStops, localItinerary } from './local-itinerary-repository';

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
    const [stops, places] = await Promise.all([
      request<Stop[]>(`${path(tripId)}/stops`),
      request<Place[]>(`${path(tripId)}/places`),
    ]);
    keepPlaces(places);
    return keepStops(tripId, stops);
  },

  places: localItinerary.places,

  searchPlaces(query, session, area) {
    const params = new URLSearchParams({
      q: query,
      session,
      ...(area ? { lat: String(area.lat), lng: String(area.lng) } : {}),
      ...(area?.countries.length ? { countries: area.countries.join(',') } : {}),
    });
    return request<PlaceSuggestion[]>(`/api/v1/places/search?${params}`);
  },

  async place(id, session) {
    const known = await localItinerary.place(id).catch(() => undefined);
    if (known && !session) return known;
    const query = session ? `?session=${session}` : '';
    const [place] = keepPlaces([await request<Place>(`/api/v1/places/${encodeURIComponent(id)}${query}`)]);
    return place ?? (await localItinerary.place(id));
  },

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
