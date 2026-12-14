import { useLocalSearchParams } from 'expo-router';

import { Split } from '@/screens/split';

export default function SplitScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <Split tripId={tripId} />;
}
