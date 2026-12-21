import { useLocalSearchParams } from 'expo-router';

import { ExpenseSheet } from '@/screens/expense';

export { ErrorBoundary } from '@/screens/error-screen';

type Params = {
  tripId: string;
  expenseId?: string;
  receipt?: string;
  amount?: string;
  currency?: string;
  title?: string;
};

export default function NewExpenseScreen() {
  const { tripId, expenseId, receipt, amount, currency, title } = useLocalSearchParams<Params>();
  return (
    <ExpenseSheet
      tripId={tripId}
      expenseId={expenseId}
      draft={{ receipt, amount: amount ? Number(amount) : undefined, currency, title }}
    />
  );
}
