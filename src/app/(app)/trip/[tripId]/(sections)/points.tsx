import { useLocalSearchParams } from 'expo-router';

import { Placeholder } from '@/screens/placeholder';

export default function PointsScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return (
    <Placeholder
      pose="cheer"
      title="No points yet"
      message="Check in at places to earn points and badges."
      checkpoint="CP10"
      links={[{ label: 'Check in', href: `/trip/${tripId}/check-in` }]}
    />
  );
}
