import { useLocalSearchParams } from 'expo-router';

import { CheckInSheet } from '@/screens/check-in';

export { ErrorBoundary } from '@/screens/error-screen';

export default function CheckInScreen() {
  const { tripId, doneId } = useLocalSearchParams<{ tripId: string; doneId?: string }>();
  return <CheckInSheet tripId={tripId} doneId={doneId} />;
}
