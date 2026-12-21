import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { watchTrip, type Topic } from '@/lib/api/live';
import { hasApi } from '@/lib/env';
import { placeKeys, playerKeys, tripKeys } from '@/lib/query/keys';

const keysFor = (tripId: string, topic: Topic) => {
  if (topic === 'members') return [tripKeys.members(tripId)];
  if (topic === 'itinerary') return [tripKeys.days(tripId), tripKeys.stops(tripId)];
  if (topic === 'budget') return [tripKeys.detail(tripId)];
  if (topic === 'money') return [tripKeys.money(tripId)];
  if (topic === 'points') return [tripKeys.journey(tripId), playerKeys.all];
  if (topic === 'photos') return [tripKeys.journey(tripId), placeKeys.root];
  return [tripKeys.detail(tripId), tripKeys.list()];
};

export function useTripLive(tripId: string) {
  const client = useQueryClient();
  useEffect(() => {
    if (!hasApi() || !tripId) return;
    return watchTrip(tripId, (topic) =>
      Promise.all(keysFor(tripId, topic).map((queryKey) => client.invalidateQueries({ queryKey }))),
    );
  }, [client, tripId]);
}
