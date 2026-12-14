import { useLocalSearchParams } from 'expo-router';

import { Placeholder } from '@/screens/placeholder';

export default function BudgetScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return (
    <Placeholder
      title="No budget yet"
      message="Set a budget and compare expected with actual spend."
      checkpoint="CP07"
      links={[{ label: 'Add expense', href: `/trip/${tripId}/expense/new` }]}
    />
  );
}
