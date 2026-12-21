import { useLocalSearchParams } from 'expo-router';

import { Summary } from '@/screens/summary';

export { ErrorBoundary } from '@/screens/error-screen';

export default function SummaryScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <Summary tripId={tripId} />;
}
