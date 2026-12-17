import { getDistance } from 'geolib';

export type Spot = { lat: number; lng: number; country?: string };

export type Area = { lat: number; lng: number; countries: string[] };

type Input = { destination?: Spot; origin?: Spot; here?: Spot; middle?: Spot };

const nearby = 100_000;

export function searchArea({ destination, origin, here, middle }: Input): Area | undefined {
  const isThere = !!here && !!destination && getDistance(here, destination) < nearby;
  const center = (isThere ? here : undefined) ?? destination ?? middle ?? origin;
  if (!center) return undefined;
  const countries = [destination, origin, here].flatMap((spot) => (spot?.country ? [spot.country] : []));
  return { lat: center.lat, lng: center.lng, countries: [...new Set(countries)] };
}
