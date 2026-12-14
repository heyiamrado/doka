import { generateKeyBetween, generateNKeysBetween } from 'fractional-indexing';

import { AppError } from '@/lib/app-error';
import { newId } from '@/lib/ids';
import { db, latency } from '@/lib/local-db';

import type { Stop } from '../domain/types';
import type { ItineraryRepository } from './itinerary-repository';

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

const save = (stop: Stop) => {
  db.setState((state) => ({ stops: { ...state.stops, [stop.id]: stop } }));
  return stop;
};

export const localItinerary: ItineraryRepository = {
  async days(tripId) {
    await latency();
    return Object.values(db.getState().days)
      .filter((day) => day.tripId === tripId)
      .sort((a, b) => a.date.localeCompare(b.date));
  },

  async stops(tripId) {
    await latency();
    return Object.values(db.getState().stops)
      .filter((stop) => stop.tripId === tripId)
      .sort(byPosition);
  },

  async places() {
    await latency();
    return Object.values(db.getState().places).sort((a, b) => a.name.localeCompare(b.name));
  },

  async addStop(tripId, input) {
    await latency();
    return save({ id: newId(), tripId, ...input, position: lastPosition(input.dayId) });
  },

  async updateStop(id, changes) {
    await latency();
    const stop = findStop(id);
    const isMove = changes.dayId !== undefined && changes.dayId !== stop.dayId;
    return save({
      ...stop,
      ...changes,
      position: isMove && changes.dayId ? lastPosition(changes.dayId) : stop.position,
    });
  },

  async removeStop(id) {
    await latency();
    const stop = findStop(id);
    db.setState((state) => {
      const { [id]: _, ...stops } = state.stops;
      return { stops };
    });
    return stop;
  },

  async restoreStop(stop) {
    await latency();
    return save(stop);
  },

  async reorder(dayId, ids) {
    await latency();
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
