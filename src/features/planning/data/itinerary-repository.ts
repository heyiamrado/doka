import type { Day, Place, Stop, StopInput } from '../domain/types';

export type StopChanges = Partial<
  Pick<Stop, 'dayId' | 'time' | 'notes' | 'expectedCost' | 'visit' | 'moments'>
>;

export type ItineraryRepository = {
  days(tripId: string): Promise<Day[]>;
  stops(tripId: string): Promise<Stop[]>;
  places(): Promise<Place[]>;
  addStop(tripId: string, input: StopInput): Promise<Stop>;
  updateStop(id: string, changes: StopChanges): Promise<Stop>;
  removeStop(id: string): Promise<Stop>;
  restoreStop(stop: Stop): Promise<Stop>;
  reorder(dayId: string, ids: string[]): Promise<void>;
};
