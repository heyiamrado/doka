import { useLocalSearchParams } from 'expo-router';

import { Settle } from '@/screens/settle';

export { ErrorBoundary } from '@/screens/error-screen';

export default function SettleScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <Settle tripId={tripId} />;
}
