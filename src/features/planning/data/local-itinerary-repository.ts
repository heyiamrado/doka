import { db, latency } from '@/lib/local-db';

import type { ItineraryRepository } from './itinerary-repository';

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
      .sort((a, b) => a.position.localeCompare(b.position));
  },
};
