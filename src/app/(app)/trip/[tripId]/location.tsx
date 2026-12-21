import { useLocalSearchParams } from 'expo-router';

import { LocationAccess } from '@/screens/location';

export { ErrorBoundary } from '@/screens/error-screen';

export default function LocationScreen() {
  const { tripId, dayId } = useLocalSearchParams<{ tripId: string; dayId: string }>();
  return <LocationAccess tripId={tripId} dayId={dayId} />;
}
