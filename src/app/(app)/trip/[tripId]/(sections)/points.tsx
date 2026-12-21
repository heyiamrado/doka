import { useLocalSearchParams } from 'expo-router';

import { Points } from '@/screens/points';

export { ErrorBoundary } from '@/screens/error-screen';

export default function PointsScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <Points tripId={tripId} />;
}
