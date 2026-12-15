import { useQuery } from '@tanstack/react-query';

import { roadKeys } from '@/lib/query/keys';

import { fetchDirections } from '../data/directions';
import type { Point } from '../data/road';

const near = (point: Point) => `${point.lat.toFixed(3)},${point.lng.toFixed(3)}`;

export function useDirections(from: Point | undefined, to: Point, place: string) {
  return useQuery({
    queryKey: roadKeys.directions(from ? near(from) : '', near(to)),
    queryFn: ({ signal }) => fetchDirections(from ?? to, to, place, signal),
    enabled: !!from,
    staleTime: Infinity,
    gcTime: 60 * 60 * 1000,
    retry: 1,
    placeholderData: (previous) => previous,
  });
}
