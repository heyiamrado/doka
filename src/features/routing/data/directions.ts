import { instruction, type Maneuver } from '../domain/instruction';
import type { Point } from './road';

export type Step = { text: string; at: Point; modifier?: string; type: string };

export type Directions = { path: Point[]; meters: number; seconds: number; steps: Step[] };

type Reply = {
  code: string;
  routes?: {
    distance: number;
    duration: number;
    geometry: { coordinates: [number, number][] };
    legs: {
      steps: { name: string; maneuver: Maneuver & { location: [number, number] } }[];
    }[];
  }[];
};

const server = 'https://router.project-osrm.org/route/v1/driving';

export const directionsUrl = (from: Point, to: Point) =>
  `${server}/${from.lng.toFixed(5)},${from.lat.toFixed(5)};${to.lng.toFixed(5)},${to.lat.toFixed(5)}?overview=full&geometries=geojson&steps=true`;

export const toDirections = (reply: Reply, place: string): Directions => {
  const route = reply.code === 'Ok' ? reply.routes?.[0] : undefined;
  if (!route?.geometry.coordinates.length) throw new Error('No road route');
  return {
    path: route.geometry.coordinates.map(([lng, lat]) => ({ lat, lng })),
    meters: route.distance,
    seconds: route.duration,
    steps: route.legs.flatMap((leg) =>
      leg.steps.map(({ name, maneuver }) => ({
        text: instruction(maneuver, name, place),
        at: { lng: maneuver.location[0], lat: maneuver.location[1] },
        modifier: maneuver.modifier,
        type: maneuver.type,
      })),
    ),
  };
};

export async function fetchDirections(from: Point, to: Point, place: string, signal?: AbortSignal) {
  const response = await fetch(directionsUrl(from, to), { signal });
  if (!response.ok) throw new Error(`Directions failed: ${response.status}`);
  return toDirections(await response.json(), place);
}
