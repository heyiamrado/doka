import { useLocalSearchParams } from 'expo-router';

import { Placeholder } from '@/screens/placeholder';

export default function SplitScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return (
    <Placeholder
      title="No spending yet"
      message="Log an expense and split it with your group."
      checkpoint="CP06"
      links={[
        { label: 'Add expense', href: `/trip/${tripId}/expense/new` },
        { label: 'Expense details', href: `/trip/${tripId}/expense/demo` },
        { label: 'Settle up', href: `/trip/${tripId}/settle` },
      ]}
    />
  );
}
