import { getDistance } from 'geolib';

import type { Place } from '@/features/planning/domain/types';

const cityLimit = 30000;

export function areaCity(places: Place[], destination: string, position?: { lat: number; lng: number }) {
  const closest = position
    ? places
        .map((place) => ({ place, distance: getDistance(position, place) }))
        .sort((a, b) => a.distance - b.distance)[0]
    : undefined;
  return closest && closest.distance <= cityLimit
    ? closest.place.city
    : (destination.split(',')[0] ?? destination);
}
