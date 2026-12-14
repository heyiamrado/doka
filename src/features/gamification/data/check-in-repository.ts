import type { CheckIn } from '@/features/journey/domain/types';

export type CheckInInput = {
  placeId: string;
  stopId?: string;
  sessionId?: string;
  lat: number;
  lng: number;
  at: string;
};

export type CheckInRepository = {
  checkIns(tripId: string): Promise<CheckIn[]>;
  checkIn(tripId: string, userId: string, input: CheckInInput): Promise<CheckIn>;
};
