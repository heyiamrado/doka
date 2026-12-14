export type Point = { lat: number; lng: number };

type Reply = { code: string; routes?: { geometry: { coordinates: [number, number][] } }[] };

const server = 'https://router.project-osrm.org/route/v1/driving';

export const roadUrl = (points: Point[]) =>
  `${server}/${points.map((point) => `${point.lng.toFixed(5)},${point.lat.toFixed(5)}`).join(';')}?overview=full&geometries=geojson`;

export const toPath = (reply: Reply): Point[] => {
  const line = reply.code === 'Ok' ? reply.routes?.[0]?.geometry.coordinates : undefined;
  if (!line?.length) throw new Error('No road route');
  return line.map(([lng, lat]) => ({ lat, lng }));
};

export async function fetchRoad(points: Point[], signal?: AbortSignal) {
  const response = await fetch(roadUrl(points), { signal });
  if (!response.ok) throw new Error(`Road route failed: ${response.status}`);
  return toPath(await response.json());
}
