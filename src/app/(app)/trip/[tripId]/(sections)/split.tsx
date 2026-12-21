import { useLocalSearchParams } from 'expo-router';

import { Split } from '@/screens/split';

export { ErrorBoundary } from '@/screens/error-screen';

export default function SplitScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <Split tripId={tripId} />;
}
