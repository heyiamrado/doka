import { useLocalSearchParams } from 'expo-router';

import type { BadgeKey } from '@/features/gamification';
import { BadgeSheet } from '@/screens/badges/badge';

export default function BadgeScreen() {
  const { key } = useLocalSearchParams<{ key: BadgeKey }>();
  return <BadgeSheet badgeKey={key} />;
}
