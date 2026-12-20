import { router } from 'expo-router';
import { Pressable } from 'react-native';

import { useSyncStatus } from '@/features/money';
import { Pill } from '@/ui';

export function SyncBadge({ tripId }: { tripId: string }) {
  const { isOffline, failed, waiting } = useSyncStatus(tripId);
  if (failed) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${failed} not synced, open sync issues`}
        hitSlop={8}
        onPress={() => router.push('/sync-issues')}
      >
        <Pill label={`${failed} not synced`} tone="danger" />
      </Pressable>
    );
  }
  if (isOffline) return <Pill label={waiting ? `Offline · ${waiting} to send` : 'Offline'} tone="warning" />;
  if (waiting) return <Pill label={`Syncing ${waiting}`} tone="primary" />;
  return null;
}
