import { useLocalSearchParams } from 'expo-router';

import { Budget } from '@/screens/budget';

export { ErrorBoundary } from '@/screens/error-screen';

export default function BudgetScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <Budget tripId={tripId} />;
}
