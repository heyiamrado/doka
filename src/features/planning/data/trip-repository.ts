import type { Member, Trip } from '../domain/types';

export type TripRepository = {
  list(userId: string): Promise<Trip[]>;
  get(id: string): Promise<Trip>;
  members(tripId: string): Promise<Member[]>;
};
