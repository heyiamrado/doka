import { Stack } from 'expo-router';
import { useShareIntentContext } from 'expo-share-intent';

import { ShareReceipt } from '@/screens/share';
import { SharePlace } from '@/screens/share/place';

export { ErrorBoundary } from '@/screens/error-screen';

export default function ShareScreen() {
  const { shareIntent } = useShareIntentContext();
  const text = [shareIntent.text, shareIntent.webUrl].filter(Boolean).join('\n');
  const isImage = shareIntent.files?.some((file) => file.mimeType.startsWith('image/'));
  if (text && !isImage) {
    return (
      <>
        <Stack.Screen options={{ title: 'Add a place' }} />
        <SharePlace text={text} />
      </>
    );
  }
  return <ShareReceipt />;
}
