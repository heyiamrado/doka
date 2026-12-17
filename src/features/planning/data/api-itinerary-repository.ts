import { request } from '@/lib/api/client';
import { AppError } from '@/lib/app-error';
import { newId } from '@/lib/ids';

import type { Address, Day, Place, PlaceSuggestion, Stop } from '../domain/types';
import type { ItineraryRepository, OpenedLink, Spot } from './itinerary-repository';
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

  nearbyPlaces({ lat, lng }: Spot, radius = 150) {
    return request<PlaceSuggestion[]>(`/api/v1/places/nearby?lat=${lat}&lng=${lng}&radius=${radius}`);
  },

  openMapLink(url: string, near?: Spot) {
    const params = new URLSearchParams({
      url,
      ...(near ? { lat: near.lat.toFixed(4), lng: near.lng.toFixed(4) } : {}),
    });
    return request<OpenedLink>(`/api/v1/places/link?${params}`);
  },

  addressAt({ lat, lng }: Spot) {
    return request<Address>(`/api/v1/places/address?lat=${lat}&lng=${lng}`);
  },

  async savedAround({ lat, lng }: Spot) {
    return keepPlaces(await request<Place[]>(`/api/v1/places/around?lat=${lat}&lng=${lng}`));
  },

  similarPlaces(name, { lat, lng }) {
    const params = new URLSearchParams({ name, lat: String(lat), lng: String(lng) });
    return request<Place[]>(`/api/v1/places/similar?${params}`);
  },

  async addPlace(input) {
    const [place] = keepPlaces([
      await request<Place>('/api/v1/places', json('POST', { id: newId(), ...input })),
    ]);
    if (!place) throw new AppError('validation', "Couldn't save the place");
    return place;
  },

  async reportPlace(id, reason) {
    await request(`/api/v1/places/${encodeURIComponent(id)}/report`, json('POST', { reason }));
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
