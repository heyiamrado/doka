import type { BadgeKey } from '@/features/gamification';
import { legColors, type IconName } from '@/ui';

export const badgeLook: Record<BadgeKey, { icon: IconName; color: string }> = {
  first_steps: { icon: { ios: 'figure.walk', android: 'directions_walk' }, color: legColors[0] },
  day_explorer: { icon: { ios: 'sun.max.fill', android: 'wb_sunny' }, color: legColors[1] },
  trip_collector: { icon: { ios: 'flag.checkered', android: 'flag' }, color: legColors[3] },
  globetrotter: { icon: { ios: 'globe.asia.australia.fill', android: 'public' }, color: legColors[4] },
  marathon: { icon: { ios: 'figure.run', android: 'directions_run' }, color: legColors[5] },
  budget_hero: { icon: { ios: 'banknote.fill', android: 'savings' }, color: legColors[3] },
  squad_goals: { icon: { ios: 'person.3.fill', android: 'groups' }, color: legColors[2] },
  all_square: { icon: { ios: 'checkmark.seal.fill', android: 'verified' }, color: legColors[0] },
};
