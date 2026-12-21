import type { CheckIn } from '@/features/journey/domain/types';
import type { Stop } from '@/features/planning/domain/types';

export type CheckInInput = {
  placeId: string;
  stopId?: string;
  sessionId?: string;
  lat: number;
  lng: number;
  at: string;
  isMocked?: boolean;
};

export type CheckInRepository = {
  checkIns(tripId: string): Promise<CheckIn[]>;
  mine(userId: string): Promise<CheckIn[]>;
  checkIn(tripId: string, userId: string, input: CheckInInput): Promise<{ checkIn: CheckIn }>;
  addToPlan(checkInId: string): Promise<Stop>;
};
