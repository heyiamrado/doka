import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { checkInCommands } from '@/features/gamification';
import { journeyCommands } from '@/features/journey';
import { moneyCommands } from '@/features/money';
import { hasApi } from '@/lib/env';
import { useOutbox } from '@/lib/outbox';
import { playerKeys, tripKeys } from '@/lib/query/keys';

const handlers = { ...moneyCommands, ...checkInCommands, ...journeyCommands };

export function useSync(isSignedIn: boolean) {
  const client = useQueryClient();
  const onSynced = useCallback(
    (tripIds: string[]) => {
      tripIds.forEach((tripId) => client.invalidateQueries({ queryKey: tripKeys.detail(tripId) }));
      client.invalidateQueries({ queryKey: playerKeys.all });
    },
    [client],
  );
  useOutbox(handlers, onSynced, hasApi() && isSignedIn);
}
