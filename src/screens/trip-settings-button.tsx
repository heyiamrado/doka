import { router } from 'expo-router';

import { IconButton } from '@/ui';

export function TripSettingsButton({ tripId }: { tripId: string }) {
  return (
    <IconButton
      icon={{ ios: 'gearshape', android: 'settings' }}
      label="Trip settings"
      onPress={() => router.push(`/trip/${tripId}/settings`)}
    />
  );
}
