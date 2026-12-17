import { useLocalSearchParams } from 'expo-router';

import { NewStop } from '@/screens/stop/new';

export default function NewStopScreen() {
  const { tripId, dayId, placeId } = useLocalSearchParams<{
    tripId: string;
    dayId?: string;
    placeId?: string;
  }>();
  return <NewStop tripId={tripId} dayId={dayId} placeId={placeId} />;
}
