import { useLocalSearchParams } from 'expo-router';

import { Navigate } from '@/screens/navigate';

export { ErrorBoundary } from '@/screens/error-screen';

export default function NavigateScreen() {
  const { tripId, stopId } = useLocalSearchParams<{ tripId: string; stopId: string }>();
  return <Navigate tripId={tripId} stopId={stopId} />;
}
