import type { CheckIn, Coordinate, DaySession, SessionAction, TrackPoint } from '../domain/types';

export type JourneyRepository = {
  sessions(tripId: string, userId: string): Promise<DaySession[]>;
  track(sessionId: string): Promise<TrackPoint[]>;
  checkIns(tripId: string, userId: string): Promise<CheckIn[]>;
  demoRoute(dayId: string): Promise<Coordinate[]>;
  start(tripId: string, dayId: string, userId: string): Promise<DaySession>;
  apply(sessionId: string, action: SessionAction): Promise<DaySession>;
  append(sessionId: string, points: TrackPoint[]): Promise<void>;
};
