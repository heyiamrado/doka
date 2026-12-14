import { useQuery } from '@tanstack/react-query';

import { roadKeys } from '@/lib/query/keys';

import { fetchRoad, type Point } from '../data/road';

export function useRoad(points: Point[]) {
  const key = points.map((point) => `${point.lat.toFixed(5)},${point.lng.toFixed(5)}`).join(';');
  const query = useQuery({
    queryKey: roadKeys.path(key),
    queryFn: ({ signal }) => fetchRoad(points, signal),
    enabled: points.length > 1,
    staleTime: Infinity,
    gcTime: 24 * 60 * 60 * 1000,
    retry: 1,
  });
  return query.data;
}
