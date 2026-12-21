import { useLocalSearchParams } from 'expo-router';

import { StopDetail } from '@/screens/stop/detail';

export { ErrorBoundary } from '@/screens/error-screen';

export default function StopScreen() {
  const { tripId, stopId } = useLocalSearchParams<{ tripId: string; stopId: string }>();
  return <StopDetail tripId={tripId} stopId={stopId} />;
}
