import { useLocalSearchParams } from 'expo-router';

import { Budget } from '@/screens/budget';

export default function BudgetScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <Budget tripId={tripId} />;
}
