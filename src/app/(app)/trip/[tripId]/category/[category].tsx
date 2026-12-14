import { useLocalSearchParams } from 'expo-router';

import type { ExpenseCategory } from '@/features/money';
import { CategoryExpenses } from '@/screens/budget/category';

export default function CategoryScreen() {
  const { tripId, category } = useLocalSearchParams<{ tripId: string; category: ExpenseCategory }>();
  return <CategoryExpenses tripId={tripId} category={category} />;
}
