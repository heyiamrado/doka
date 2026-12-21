import { useLocalSearchParams } from 'expo-router';

import { TripSettings } from '@/screens/trip-settings';

export { ErrorBoundary } from '@/screens/error-screen';

export default function TripSettingsScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <TripSettings tripId={tripId} />;
}
