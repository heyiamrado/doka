import { useLocalSearchParams } from 'expo-router';

import { LegDetail } from '@/screens/leg';

export { ErrorBoundary } from '@/screens/error-screen';

export default function LegScreen() {
  const { tripId, legId } = useLocalSearchParams<{ tripId: string; legId: string }>();
  return <LegDetail tripId={tripId} legId={legId} />;
}
