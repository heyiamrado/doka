import { useLocalSearchParams } from 'expo-router';

import { TripSettings } from '@/screens/trip-settings';

export default function TripSettingsScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <TripSettings tripId={tripId} />;
}
