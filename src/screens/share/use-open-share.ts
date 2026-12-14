import { router } from 'expo-router';
import { useShareIntentContext } from 'expo-share-intent';
import { useEffect } from 'react';

export function useOpenShare(isSignedIn: boolean) {
  const { hasShareIntent } = useShareIntentContext();

  useEffect(() => {
    if (hasShareIntent && isSignedIn) router.navigate('/share');
  }, [hasShareIntent, isSignedIn]);
}
