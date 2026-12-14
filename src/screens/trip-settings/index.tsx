import { router } from 'expo-router';
import { Alert, StyleSheet, View } from 'react-native';

import {
  nextStatus,
  useCanEdit,
  useDeleteTrip,
  useIsOwner,
  useSetTripStatus,
  useTrip,
} from '@/features/planning';
import { Button, Card, EmptyState, Pill, Screen, Skeleton, Text } from '@/ui';

import { statusLabel } from '../trip-header';
import { Info } from './info';
import { Invite } from './invite';
import { Members } from './members';

export function TripSettings({ tripId }: { tripId: string }) {
  const trip = useTrip(tripId);
  const canEdit = useCanEdit(tripId);
  const isOwner = useIsOwner(tripId);
  const setStatus = useSetTripStatus(tripId);
  const remove = useDeleteTrip();

  if (trip.isPending) {
    return (
      <Screen>
        <Skeleton height={240} />
        <Skeleton height={120} />
      </Screen>
    );
  }
  if (!trip.data) {
    return <EmptyState title="Trip not found" message="It may have been deleted." pose="oops" />;
  }

  const data = trip.data;
  const next = nextStatus[data.status];
  const confirmDelete = () =>
    Alert.alert(
      `Delete “${data.name}”?`,
      'Plans, expenses and photos for this trip will be removed for everyone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => remove.mutate(tripId, { onSuccess: () => router.dismissTo('/') }),
        },
      ],
    );

  return (
    <Screen>
      <Info key={`${data.id}-${canEdit}`} trip={data} canEdit={canEdit} />
      <Card>
        <Text variant="headline">Status</Text>
        <View style={styles.row}>
          <Pill label={statusLabel[data.status]} tone={data.status === 'active' ? 'primary' : 'neutral'} />
        </View>
        {canEdit && next ? (
          <Button
            title={next.label}
            variant="secondary"
            loading={setStatus.isPending}
            onPress={() => setStatus.mutate(next.status)}
          />
        ) : null}
      </Card>
      <Invite trip={data} />
      <Members tripId={tripId} isOwner={isOwner} canEdit={canEdit} />
      {isOwner ? (
        <Button title="Delete trip" variant="danger" loading={remove.isPending} onPress={confirmDelete} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
});
