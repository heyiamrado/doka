import type { MapPoint } from './types';

export const numbered = (points: MapPoint[]) =>
  new Map(points.filter((point) => !point.mark).map((point, index) => [point.id, index + 1]));
