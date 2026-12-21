import { useLocalSearchParams } from 'expo-router';

import { PlaceDetail } from '@/screens/place';

export { ErrorBoundary } from '@/screens/error-screen';

export default function PlaceScreen() {
  const { tripId, placeId } = useLocalSearchParams<{ tripId: string; placeId: string }>();
  return <PlaceDetail tripId={tripId} placeId={placeId} />;
}
