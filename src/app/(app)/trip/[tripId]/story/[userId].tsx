import { useLocalSearchParams } from 'expo-router';

import { Story } from '@/screens/story';

export { ErrorBoundary } from '@/screens/error-screen';

export default function StoryScreen() {
  const { tripId, userId } = useLocalSearchParams<{ tripId: string; userId: string }>();
  return <Story key={userId} tripId={tripId} userId={userId} />;
}
