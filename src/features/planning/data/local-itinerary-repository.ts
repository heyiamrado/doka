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
    return Object.values(db.getState().days)
      .filter((day) => day.tripId === tripId)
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

  async searchPlaces(query, _session, near) {
    const wanted = plain(query.trim());
    const distance = (place: Place) => (near ? getDistance(near, place) : 0);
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
