import type { Area } from '../domain/search-area';
import type {
  Address,
  Day,
  Place,
  PlaceInput,
  PlaceSuggestion,
  ReportReason,
  Stop,
  StopInput,
} from '../domain/types';

export type OpenedLink = {
  url: string;
  place?: { name?: string; address?: string; lat: number; lng: number; isExact: boolean };
};

export type Spot = { lat: number; lng: number };

export type StopChanges = Partial<Pick<Stop, 'dayId' | 'time' | 'notes' | 'expectedCost' | 'visit'>>;

export type ItineraryRepository = {
  days(tripId: string): Promise<Day[]>;
  stops(tripId: string): Promise<Stop[]>;
  places(): Promise<Place[]>;
  searchPlaces(query: string, session: string, area?: Area): Promise<PlaceSuggestion[]>;
  place(id: string, session?: string): Promise<Place>;
  nearbyPlaces(spot: Spot, radius?: number): Promise<PlaceSuggestion[]>;
  savedAround(spot: Spot): Promise<Place[]>;
  addressAt(spot: Spot): Promise<Address>;
  openMapLink(url: string, near?: Spot): Promise<OpenedLink>;
  similarPlaces(name: string, spot: Spot): Promise<Place[]>;
  addPlace(input: PlaceInput): Promise<Place>;
  reportPlace(id: string, reason: ReportReason): Promise<void>;
  addStop(tripId: string, input: StopInput): Promise<Stop>;
  updateStop(tripId: string, id: string, changes: StopChanges): Promise<Stop>;
  removeStop(tripId: string, id: string): Promise<Stop>;
  restoreStop(stop: Stop): Promise<Stop>;
  reorder(tripId: string, dayId: string, ids: string[]): Promise<void>;
};
