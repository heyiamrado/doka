import { useLocalSearchParams } from 'expo-router';

import { Placeholder } from '@/screens/placeholder';

export default function JourneyScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return (
    <Placeholder
      title="Start your day"
      message="Doka will draw your route on the map as you go."
      checkpoint="CP08"
      links={[
        { label: 'Check in', href: `/trip/${tripId}/check-in` },
        { label: 'Leg details', href: `/trip/${tripId}/leg/demo` },
        { label: 'Photo', href: `/trip/${tripId}/photo/demo` },
        { label: 'Replay the day', href: `/trip/${tripId}/replay` },
      ]}
    />
  );
}
