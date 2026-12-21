import type { Day, Place, Stop, Trip } from './types';

export type StopRegion = { identifier: string; latitude: number; longitude: number; radius: number };

export const minRadius = 100;
export const regionLimit = 20;

export const regionId = (tripId: string, stopId: string, name: string) => [tripId, stopId, name].join('|');

export function readRegion(identifier: string) {
  const [tripId = '', stopId = '', ...name] = identifier.split('|');
  return { tripId, stopId, name: name.join('|') };
}

export function stopRegions(trip: Trip, days: Day[], stops: Stop[], places: Place[], today: string): StopRegion[] {
  if (trip.status !== 'active') return [];
  const day = days.find((item) => item.date === today);
  if (!day) return [];
  const byId = new Map(places.map((place) => [place.id, place]));
  return stops
    .filter((stop) => stop.dayId === day.id && !stop.visit)
    .flatMap((stop) => {
      const place = byId.get(stop.placeId);
      return place
        ? [
            {
              identifier: regionId(trip.id, stop.id, place.name),
              latitude: place.lat,
              longitude: place.lng,
              radius: Math.max(place.radius, minRadius),
            },
          ]
        : [];
    });
}
