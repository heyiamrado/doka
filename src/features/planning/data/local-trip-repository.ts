import { AppError } from '@/lib/app-error';
import { db, latency } from '@/lib/local-db';

import type { TripRepository } from './trip-repository';

const membersOf = (tripId: string) =>
  Object.values(db.getState().members).filter((member) => member.tripId === tripId);

export const localTrips: TripRepository = {
  async list(userId) {
    await latency();
    const { trips, members } = db.getState();
    const ids = new Set(
      Object.values(members)
        .filter((member) => member.userId === userId)
        .map((member) => member.tripId),
    );
    return Object.values(trips)
      .filter((trip) => ids.has(trip.id))
      .sort((a, b) => b.startDate.localeCompare(a.startDate));
  },

  async get(id) {
    await latency();
    const trip = db.getState().trips[id];
    if (!trip) throw new AppError('not-found', 'Trip not found.');
    return trip;
  },

  async members(tripId) {
    await latency();
    return membersOf(tripId);
  },
};
