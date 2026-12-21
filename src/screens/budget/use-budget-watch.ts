import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useBudget, type BudgetState } from '@/features/money';
import { useAlertSettings } from '@/lib/alert-settings';
import { useBudgetAlerts } from '@/lib/budget-alerts';
import { notify } from '@/lib/notifications';
import { toast } from '@/ui';

import { categoryLabels } from '../money/category-chips';

const rank: Record<BudgetState, number> = { none: 0, ok: 0, warning: 1, over: 2 };

export function useBudgetWatch(tripId: string) {
  const summary = useBudget(tripId).data;
  const reached = useBudgetAlerts((state) => state.reached);
  const reach = useBudgetAlerts((state) => state.reach);
  const canNotify = useAlertSettings((state) => state.budget);

  useEffect(() => {
    if (!summary) return;
    const lines = [
      { key: `${tripId}:total`, name: 'The trip', state: summary.total.state },
      ...summary.categories.map((item) => ({
        key: `${tripId}:${item.category}`,
        name: categoryLabels[item.category],
        state: item.state,
      })),
    ];
    for (const { key, name, state } of lines) {
      const before = reached[key];
      if (state === 'none' || state === 'ok') {
        if (!before) reach(key, 'ok');
        continue;
      }
      if (before && rank[state] <= rank[before]) continue;
      reach(key, state);
      if (!before) continue;
      const message = state === 'over' ? `${name} is over budget` : `${name} has used 80% of its budget`;
      if (AppState.currentState === 'active') {
        toast(message, { pose: state === 'over' ? 'oops' : 'shy', isError: state === 'over' });
      } else if (canNotify) {
        notify(message, 'Open the budget to see where it went.', `/trip/${tripId}/budget`);
      }
    }
  }, [summary, reached, reach, tripId, canNotify]);
}
