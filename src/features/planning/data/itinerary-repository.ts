import type { Area } from '../domain/search-area';
import type { Day, Place, PlaceSuggestion, Stop, StopInput } from '../domain/types';

export type StopChanges = Partial<Pick<Stop, 'dayId' | 'time' | 'notes' | 'expectedCost' | 'visit'>>;

export type ItineraryRepository = {
  days(tripId: string): Promise<Day[]>;
  stops(tripId: string): Promise<Stop[]>;
  places(): Promise<Place[]>;
  searchPlaces(query: string, session: string, area?: Area): Promise<PlaceSuggestion[]>;
  place(id: string, session?: string): Promise<Place>;
  addStop(tripId: string, input: StopInput): Promise<Stop>;
  updateStop(tripId: string, id: string, changes: StopChanges): Promise<Stop>;
  removeStop(tripId: string, id: string): Promise<Stop>;
  restoreStop(stop: Stop): Promise<Stop>;
  reorder(tripId: string, dayId: string, ids: string[]): Promise<void>;
};
