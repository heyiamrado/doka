import { createOSMStream } from 'osm-pbf-parser-node';

import { placeOf, type OsmPlace, type Tags } from './tags.js';

type Member = { type: 'node' | 'way' | 'relation'; ref: number; role: string };

export type Item = {
  type?: 'node' | 'way' | 'relation';
  id: number;
  lat?: number;
  lon?: number;
  refs?: number[];
  members?: Member[];
  tags?: Tags;
};

export type Open = (withTags: boolean) => AsyncIterable<Item>;

type Found = NonNullable<ReturnType<typeof placeOf>>;

type Shape = { id: string; place: Found; ways: number[] };

export const openFile =
  (file: string): Open =>
  (withTags) =>
    createOSMStream(file, { withTags, withInfo: false }) as AsyncIterable<Item>;

const centre = (points: [number, number][]) => {
  const lats = points.map(([lat]) => lat);
  const lngs = points.map(([, lng]) => lng);
  return {
    lat: (Math.min(...lats) + Math.max(...lats)) / 2,
    lng: (Math.min(...lngs) + Math.max(...lngs)) / 2,
  };
};

const keyOf = (place: OsmPlace) =>
  `${place.name.toLowerCase()}|${place.lat.toFixed(2)}|${place.lng.toFixed(2)}`;

const once = (places: OsmPlace[]) => {
  const seen = new Set<string>();
  return places.filter((place) => {
    const key = keyOf(place);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const hasPoint = (item: Item): item is Item & { lat: number; lon: number } =>
  item.type === 'node' && item.lat !== undefined && item.lon !== undefined;

async function outlines(open: Open, wanted: Set<number>) {
  const ways = new Map<number, number[]>();
  if (!wanted.size) return ways;
  for await (const item of open(false)) {
    if (item.type === 'relation') break;
    if (item.type === 'way' && wanted.has(item.id) && item.refs) ways.set(item.id, item.refs);
  }
  return ways;
}

async function pointsOf(open: Open, wanted: Set<number>) {
  const points = new Map<number, [number, number]>();
  if (!wanted.size) return points;
  for await (const item of open(false)) {
    if (item.type && item.type !== 'node') break;
    if (hasPoint(item) && wanted.has(item.id)) points.set(item.id, [item.lat, item.lon]);
  }
  return points;
}

export async function readPlaces(open: Open) {
  const found: OsmPlace[] = [];
  const ways = new Map<number, number[]>();
  const shapes: Shape[] = [];
  const members = new Set<number>();
  for await (const item of open(true)) {
    const place = item.tags && placeOf(item.tags);
    if (!place) continue;
    if (hasPoint(item)) found.push({ ...place, id: `osm:n${item.id}`, lat: item.lat, lng: item.lon });
    if (item.type === 'way' && item.refs?.length) {
      ways.set(item.id, item.refs);
      shapes.push({ id: `osm:w${item.id}`, place, ways: [item.id] });
    }
    if (item.type === 'relation') {
      const outer = (item.members ?? []).filter((member) => member.type === 'way' && member.role !== 'inner');
      if (outer.length)
        shapes.push({ id: `osm:r${item.id}`, place, ways: outer.map((member) => member.ref) });
      outer.forEach((member) => ways.has(member.ref) || members.add(member.ref));
    }
  }
  for (const [id, refs] of await outlines(open, members)) ways.set(id, refs);
  const points = await pointsOf(open, new Set([...ways.values()].flat()));
  for (const shape of shapes) {
    const known = shape.ways.flatMap((way) =>
      (ways.get(way) ?? []).flatMap((ref) => {
        const point = points.get(ref);
        return point ? [point] : [];
      }),
    );
    if (known.length) found.push({ ...shape.place, id: shape.id, ...centre(known) });
  }
  return once(found);
}
