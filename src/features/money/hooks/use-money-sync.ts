import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { hasApi } from '@/lib/env';
import { useOutbox } from '@/lib/outbox';
import { tripKeys } from '@/lib/query/keys';

import { moneyCommands } from '../data/api-money-repository';

export function useMoneySync(isSignedIn: boolean) {
  const client = useQueryClient();
  const onSynced = useCallback(
    (tripIds: string[]) =>
      tripIds.forEach((tripId) => client.invalidateQueries({ queryKey: tripKeys.money(tripId) })),
    [client],
  );
  useOutbox(moneyCommands, onSynced, hasApi() && isSignedIn);
}
