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

export type PointsKey = 'base' | 'first_visit' | 'planned_stop' | 'on_time';

export type PointsLine = {
  key: PointsKey;
  points: number;
};

export type CheckIn = {
  id: string;
  tripId: string;
  userId: string;
  sessionId?: string;
  stopId?: string;
  placeId: string;
  at: string;
  points: PointsLine[];
  isPending?: boolean;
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
  placeId?: string;
  isPublic?: boolean;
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
