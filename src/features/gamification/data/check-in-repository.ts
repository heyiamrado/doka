import type { CheckIn } from '@/features/journey/domain/types';
import type { Stop } from '@/features/planning/domain/types';

import type { Badge } from '../domain/badges';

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
  mine(userId: string): Promise<CheckIn[]>;
  checkIn(
    tripId: string,
    userId: string,
    input: CheckInInput,
  ): Promise<{ checkIn: CheckIn; badges: Badge[] }>;
  badges(userId: string): Promise<Badge[]>;
  seeBadge(id: string): Promise<void>;
  addToPlan(checkInId: string): Promise<Stop>;
};
