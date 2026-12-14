import { useLocalSearchParams } from 'expo-router';

import { Settle } from '@/screens/settle';

export default function SettleScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <Settle tripId={tripId} />;
}
