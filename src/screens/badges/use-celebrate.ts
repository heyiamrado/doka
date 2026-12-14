import { router } from 'expo-router';
import { useEffect } from 'react';

import { useBadges } from '@/features/gamification';

const shown = new Set<string>();

export function useCelebrate() {
  const badges = useBadges();
  const fresh = badges.data?.find((badge) => !badge.seenAt && !shown.has(badge.id));

  useEffect(() => {
    if (!fresh) return;
    shown.add(fresh.id);
    router.push({ pathname: '/badge/[key]', params: { key: fresh.key } });
  }, [fresh]);
}
