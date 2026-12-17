import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing';
import { getDistance } from 'geolib';

import { AppError } from '@/lib/app-error';
import { newId } from '@/lib/ids';
import { db } from '@/lib/local-db';

import type { Day, Place, Stop } from '../domain/types';
import type { ItineraryRepository } from './itinerary-repository';

const plain = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

const nearbyRange = 150;

const byPosition = (a: Stop, b: Stop) => (a.position < b.position ? -1 : a.position > b.position ? 1 : 0);

const dayStops = (dayId: string) =>
  Object.values(db.getState().stops)
    .filter((stop) => stop.dayId === dayId)
    .sort(byPosition);

const lastPosition = (dayId: string) => generateKeyBetween(dayStops(dayId).at(-1)?.position ?? null, null);

const findStop = (id: string) => {
  const stop = db.getState().stops[id];
  if (!stop) throw new AppError('not-found', 'Stop not found');
  return stop;
};

export const keepDays = (tripId: string, days: Day[]) => {
  db.setState((state) => ({
    days: {
      ...Object.fromEntries(Object.entries(state.days).filter(([, day]) => day.tripId !== tripId)),
      ...Object.fromEntries(days.map((day) => [day.id, day])),
    },
  }));
  return days;
};

export const keepStops = (tripId: string, stops: Stop[]) => {
  db.setState((state) => ({
    stops: {
      ...Object.fromEntries(Object.entries(state.stops).filter(([, stop]) => stop.tripId !== tripId)),
      ...Object.fromEntries(stops.map((stop) => [stop.id, stop])),
    },
  }));
  return stops;
};

export const keepPlaces = (places: Place[]) => {
  db.setState((state) => ({
    places: { ...state.places, ...Object.fromEntries(places.map((place) => [place.id, place])) },
  }));
  return places;
};

export const keepStop = (stop: Stop) => {
  db.setState((state) => ({ stops: { ...state.stops, [stop.id]: stop } }));
  return stop;
};

export const localItinerary: ItineraryRepository = {
  async days(tripId) {
    const { days, stops, trips } = db.getState();
    const trip = trips[tripId];
    const used = new Set(Object.values(stops).map((stop) => stop.dayId));
    const shown = (day: Day) =>
      used.has(day.id) || !trip || (day.date >= trip.startDate && day.date <= trip.endDate);
    return Object.values(days)
      .filter((day) => day.tripId === tripId && shown(day))
      .sort((a, b) => a.date.localeCompare(b.date));
  },

  async stops(tripId) {
    return Object.values(db.getState().stops)
      .filter((stop) => stop.tripId === tripId)
      .sort(byPosition);
  },

  async places() {
    return Object.values(db.getState().places).sort((a, b) => a.name.localeCompare(b.name));
  },

  async searchPlaces(query, _session, area) {
    const wanted = plain(query.trim());
    const distance = (place: Place) => (area ? getDistance(area, place) : 0);
    return Object.values(db.getState().places)
      .filter((place) => plain(place.name).includes(wanted))
      .sort((a, b) => distance(a) - distance(b))
      .slice(0, 8)
      .map((place) => ({ id: place.id, name: place.name, address: place.city }));
  },

  async place(id) {
    const place = db.getState().places[id];
    if (!place) throw new AppError('not-found', 'Place not found');
    return place;
  },

  async openMapLink(url) {
    return { url };
  },

  async addressAt() {
    return {};
  },

  async savedAround(spot) {
    return Object.values(db.getState().places)
      .map((place) => ({ place, distance: getDistance(spot, place) }))
      .filter(({ distance }) => distance <= 20_000)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 60)
      .map(({ place }) => place);
  },

  async nearbyPlaces(spot, radius = nearbyRange) {
    return Object.values(db.getState().places)
      .map((place) => ({ place, distance: getDistance(spot, place) }))
      .filter(({ distance }) => distance <= radius)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 10)
      .map(({ place, distance }) => ({
        id: place.id,
        name: place.name,
        address: place.city,
        distance,
        lat: place.lat,
        lng: place.lng,
      }));
  },

  async similarPlaces(name, spot) {
    const wanted = plain(name.trim());
    return Object.values(db.getState().places).filter(
      (place) =>
        getDistance(spot, place) <= nearbyRange &&
        (plain(place.name).includes(wanted) || wanted.includes(plain(place.name))),
    );
  },

  async addPlace(input) {
    const [place] = keepPlaces([{ ...input, id: `doka:${newId()}`, city: input.city ?? '', radius: 80 }]);
    if (!place) throw new AppError('validation', "Couldn't save the place");
    return place;
  },

  async reportPlace() {},

  async addStop(tripId, input) {
    return keepStop({ id: newId(), tripId, ...input, position: lastPosition(input.dayId) });
  },

  async updateStop(_tripId, id, changes) {
    const stop = findStop(id);
    const isMove = changes.dayId !== undefined && changes.dayId !== stop.dayId;
    return keepStop({
      ...stop,
      ...changes,
      position: isMove && changes.dayId ? lastPosition(changes.dayId) : stop.position,
    });
  },

  async removeStop(_tripId, id) {
    const stop = findStop(id);
    db.setState((state) => {
      const { [id]: _, ...stops } = state.stops;
      return { stops };
    });
    return stop;
  },

  async restoreStop(stop) {
    return keepStop(stop);
  },

  async reorder(_tripId, dayId, ids) {
    const positions = generateNKeysBetween(null, null, ids.length);
    db.setState((state) => ({
      stops: {
        ...state.stops,
        ...Object.fromEntries(
          ids.flatMap((id, index) => {
            const stop = state.stops[id];
            return stop && stop.dayId === dayId
              ? [[id, { ...stop, position: positions[index] ?? stop.position }]]
              : [];
          }),
        ),
      },
    }));
  },
};
