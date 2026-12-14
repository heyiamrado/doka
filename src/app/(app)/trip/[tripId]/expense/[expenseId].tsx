import { useLocalSearchParams } from 'expo-router';

import { ExpenseDetail } from '@/screens/expense/detail';

export default function ExpenseScreen() {
  const { tripId, expenseId } = useLocalSearchParams<{ tripId: string; expenseId: string }>();
  return <ExpenseDetail tripId={tripId} expenseId={expenseId} />;
}
