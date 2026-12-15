export type Point = { lat: number; lng: number };

export type Leg = { meters: number; seconds: number };

export type Road = { path: Point[]; legs: Leg[] };

type Reply = {
  code: string;
  routes?: {
    geometry: { coordinates: [number, number][] };
    legs?: { distance: number; duration: number }[];
  }[];
};

const server = 'https://router.project-osrm.org/route/v1/driving';

export const roadUrl = (points: Point[]) =>
  `${server}/${points.map((point) => `${point.lng.toFixed(5)},${point.lat.toFixed(5)}`).join(';')}?overview=full&geometries=geojson`;

export const toRoad = (reply: Reply): Road => {
  const route = reply.code === 'Ok' ? reply.routes?.[0] : undefined;
  const line = route?.geometry.coordinates;
  if (!line?.length) throw new Error('No road route');
  return {
    path: line.map(([lng, lat]) => ({ lat, lng })),
    legs: (route?.legs ?? []).map((leg) => ({ meters: leg.distance, seconds: leg.duration })),
  };
};

export async function fetchRoad(points: Point[], signal?: AbortSignal) {
  const response = await fetch(roadUrl(points), { signal });
  if (!response.ok) throw new Error(`Road route failed: ${response.status}`);
  return toRoad(await response.json());
}
