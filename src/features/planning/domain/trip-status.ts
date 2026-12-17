import { toIso } from '@/lib/dates';

import type { Trip, TripStatus } from './types';

const today = () => toIso(new Date());

export const statusFor = (startDate: string): TripStatus => (startDate <= today() ? 'active' : 'planning');

export const fresh = (trip: Trip): Trip =>
  trip.status === 'planning' && trip.startDate <= today() ? { ...trip, status: 'active' } : trip;

export const redated = (status: TripStatus, startDate?: string) =>
  startDate && (status === 'planning' || status === 'active') ? { status: statusFor(startDate) } : {};
