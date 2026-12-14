import { useLocalSearchParams } from 'expo-router';

import { Plan } from '@/screens/plan';

export default function PlanScreen() {
  const { tripId } = useLocalSearchParams<{ tripId: string }>();
  return <Plan tripId={tripId} />;
}
