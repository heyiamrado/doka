import type { Trip, TripStatus } from './types';

export type TripGroup = 'upcoming' | 'active' | 'past';

const groupOf: Record<TripStatus, TripGroup> = {
  planning: 'upcoming',
  active: 'active',
  completed: 'past',
  archived: 'past',
};

export const tripGroup = (trip: Trip) => groupOf[trip.status];

export const nextStatus: Record<TripStatus, { status: TripStatus; label: string } | null> = {
  planning: { status: 'active', label: 'Start trip' },
  active: { status: 'completed', label: 'Complete trip' },
  completed: { status: 'archived', label: 'Archive trip' },
  archived: { status: 'completed', label: 'Restore trip' },
};
