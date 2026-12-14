import { getPathLength } from 'geolib';

import type { CheckIn, Leg, TrackPoint } from './types';

const toGeo = (point: TrackPoint) => ({ latitude: point.lat, longitude: point.lng });

export function segmentsOf(points: TrackPoint[]) {
  const segments: TrackPoint[][] = [];
  for (const point of points) {
    const last = segments.at(-1);
    if (!last || point.gap) segments.push([point]);
    else last.push(point);
  }
  return segments;
}

export const distanceOf = (segments: TrackPoint[][]) =>
  segments.reduce((sum, segment) => sum + (segment.length > 1 ? getPathLength(segment.map(toGeo)) : 0), 0);

export function splitLegs(sessionId: string, points: TrackPoint[], checkIns: CheckIn[]): Leg[] {
  if (points.length === 0) return [];
  const stops = [...checkIns].sort((a, b) => a.at.localeCompare(b.at));
  const groups: TrackPoint[][] = [[]];
  let next = 0;
  for (const point of points) {
    while (next < stops.length && point.at > (stops[next]?.at ?? '')) {
      const boundary = groups.at(-1)?.at(-1);
      groups.push(boundary ? [{ ...boundary, gap: false }] : []);
      next += 1;
    }
    groups.at(-1)?.push(point);
  }
  return groups
    .filter((group) => group.length > 0)
    .map((group, index) => {
      const segments = segmentsOf(group);
      return {
        id: `${sessionId}:${index}`,
        index,
        from: stops[index - 1]?.placeId,
        to: stops[index]?.placeId,
        segments,
        startedAt: group[0]?.at ?? '',
        endedAt: group.at(-1)?.at ?? '',
        distance: distanceOf(segments),
      };
    });
}

export function legFor(legs: Leg[], at: string) {
  const first = legs[0];
  if (!first || at < first.startedAt) return first;
  return legs.find((leg) => at >= leg.startedAt && at <= leg.endedAt) ?? legs.at(-1);
}

export function activeSeconds(points: TrackPoint[]) {
  let total = 0;
  points.forEach((point, index) => {
    const previous = points[index - 1];
    if (previous && !point.gap) total += (Date.parse(point.at) - Date.parse(previous.at)) / 1000;
  });
  return total;
}
