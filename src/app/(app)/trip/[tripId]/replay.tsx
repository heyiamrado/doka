import { useLocalSearchParams } from 'expo-router';

import { Replay } from '@/screens/replay';

export default function ReplayScreen() {
  const { tripId, sessionId } = useLocalSearchParams<{ tripId: string; sessionId?: string }>();
  return <Replay tripId={tripId} sessionId={sessionId} />;
}
