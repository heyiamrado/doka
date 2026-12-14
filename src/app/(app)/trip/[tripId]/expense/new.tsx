import { useLocalSearchParams } from 'expo-router';

import { ExpenseSheet } from '@/screens/expense';

export default function NewExpenseScreen() {
  const { tripId, expenseId } = useLocalSearchParams<{ tripId: string; expenseId?: string }>();
  return <ExpenseSheet tripId={tripId} expenseId={expenseId} />;
}
