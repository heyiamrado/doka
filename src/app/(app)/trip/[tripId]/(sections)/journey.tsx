import { useLocalSearchParams } from 'expo-router';

import { Journey } from '@/screens/journey';

export default function JourneyScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <Journey tripId={tripId} />;
}
