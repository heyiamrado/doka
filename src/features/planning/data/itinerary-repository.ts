import type { Day, Stop } from '../domain/types';

export type ItineraryRepository = {
  days(tripId: string): Promise<Day[]>;
  stops(tripId: string): Promise<Stop[]>;
};
