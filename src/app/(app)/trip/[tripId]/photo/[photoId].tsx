import { useLocalSearchParams } from 'expo-router';

import { PhotoViewer } from '@/screens/photo';

export { ErrorBoundary } from '@/screens/error-screen';

export default function PhotoScreen() {
  const { tripId, photoId } = useLocalSearchParams<{ tripId: string; photoId: string }>();
  return <PhotoViewer tripId={tripId} photoId={photoId} />;
}
