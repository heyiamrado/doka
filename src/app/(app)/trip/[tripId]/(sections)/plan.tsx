import { useLocalSearchParams } from 'expo-router';

import { Placeholder } from '@/screens/placeholder';

export default function PlanScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return (
    <Placeholder
      title="No stops yet"
      message="Add places to each day and see them on the map."
      checkpoint="CP04"
      links={[
        { label: 'Add stop', href: `/trip/${tripId}/stop/new` },
        { label: 'Stop details', href: `/trip/${tripId}/stop/demo` },
      ]}
    />
  );
}
