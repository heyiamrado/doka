import { getDistance } from 'geolib';

type Point = { lat: number; lng: number };

export const lookupStep = 120;

export const nextLookup = (last: Point | undefined, center: Point) =>
  last && getDistance(last, center) < lookupStep ? last : center;
