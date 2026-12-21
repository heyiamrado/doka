import { toIso } from '@/lib/dates';

import type { Trip, TripStatus } from './types';

type Dates = Pick<Trip, 'startDate' | 'endDate'>;

const today = () => toIso(new Date());

export const statusFor = ({ startDate, endDate }: Dates): TripStatus => {
  if (endDate < today()) return 'completed';
  return startDate <= today() ? 'active' : 'planning';
};

export const fresh = (trip: Trip): Trip => {
  if (trip.status !== 'planning' && trip.status !== 'active') return trip;
  const status = statusFor(trip);
  return status === 'planning' ? trip : { ...trip, status };
};

const followsDates = new Set<TripStatus>(['planning', 'active', 'completed']);

export const redated = (trip: Trip, changes: Partial<Dates>) =>
  (changes.startDate || changes.endDate) && followsDates.has(trip.status)
    ? { status: statusFor({ ...trip, ...changes }) }
    : {};
