import { useLocalSearchParams } from 'expo-router';

import { EditBudget } from '@/screens/budget/edit';

export { ErrorBoundary } from '@/screens/error-screen';

export default function BudgetEditScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <EditBudget tripId={tripId} />;
}
