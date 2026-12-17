import { useSession } from '@/features/auth';

import { useRecentStore } from '../data/recent-places';
import type { Place } from '../domain/types';

const none: Place[] = [];

export function useRecentPlaces() {
  const userId = useSession().data?.userId ?? '';
  const places = useRecentStore((state) => state.byUser[userId] ?? none);
  const add = useRecentStore((state) => state.add);
  const clear = useRecentStore((state) => state.clear);
  return {
    places,
    add: (place: Place) => userId && add(userId, place),
    clear: () => userId && clear(userId),
  };
}
