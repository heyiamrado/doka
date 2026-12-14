import { useLocalSearchParams } from 'expo-router';

import { NewStop } from '@/screens/stop/new';

export default function NewStopScreen() {
  const { tripId, dayId } = useLocalSearchParams<{ tripId: string; dayId?: string }>();
  return <NewStop tripId={tripId} dayId={dayId} />;
}
