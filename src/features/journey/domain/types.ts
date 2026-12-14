export type SessionStatus = 'active' | 'paused' | 'ended';

export type SessionAction = 'pause' | 'resume' | 'end';

export type DaySession = {
  id: string;
  tripId: string;
  userId: string;
  dayId: string;
  status: SessionStatus;
  startedAt: string;
  endedAt?: string;
};

export type Coordinate = {
  lat: number;
  lng: number;
};

export type TrackPoint = Coordinate & {
  at: string;
  gap?: boolean;
};

export type CheckIn = {
  id: string;
  tripId: string;
  userId: string;
  sessionId: string;
  placeId: string;
  at: string;
};

export type Photo = Coordinate & {
  id: string;
  tripId: string;
  userId: string;
  sessionId?: string;
  stopId?: string;
  takenAt: string;
  uri: string;
  width: number;
  height: number;
  caption?: string;
};

export type PhotoInput = Omit<Photo, 'id' | 'tripId' | 'userId'>;

export type Leg = {
  id: string;
  index: number;
  from?: string;
  to?: string;
  segments: TrackPoint[][];
  startedAt: string;
  endedAt: string;
  distance: number;
};
