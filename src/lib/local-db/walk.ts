import { computeDestinationPoint, getDistance, getGreatCircleBearing } from 'geolib';

import type { Coordinate } from '@/features/journey/domain/types';

const step = 20;

const toGeo = (point: Coordinate) => ({ latitude: point.lat, longitude: point.lng });

export function walkPath(waypoints: Coordinate[]): Coordinate[] {
  const path: Coordinate[] = waypoints.slice(0, 1);
  waypoints.slice(1).forEach((to, leg) => {
    const from = waypoints[leg];
    if (!from) return;
    const distance = getDistance(toGeo(from), toGeo(to));
    const bearing = getGreatCircleBearing(toGeo(from), toGeo(to));
    const count = Math.max(1, Math.round(distance / step));
    const bend = (leg % 2 === 0 ? 1 : -1) * Math.min(distance * 0.12, 300);
    for (let index = 1; index <= count; index += 1) {
      const t = index / count;
      const along = computeDestinationPoint(toGeo(from), distance * t, bearing);
      const side = Math.sin(Math.PI * t) * bend + Math.sin(index * 1.3) * 4;
      const point = computeDestinationPoint(along, Math.abs(side), bearing + (side >= 0 ? 90 : -90));
      path.push({ lat: point.latitude, lng: point.longitude });
    }
  });
  return path;
}

export function loopAround(center: Coordinate, radius = 400): Coordinate[] {
  return Array.from({ length: 7 }, (_, index) => {
    const point = computeDestinationPoint(toGeo(center), radius, (index * 360) / 6);
    return { lat: point.latitude, lng: point.longitude };
  });
}
