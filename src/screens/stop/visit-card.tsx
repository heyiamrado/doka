import { router } from 'expo-router';

import { useAddPhotos, usePhotos } from '@/features/journey';
import type { Place, Stop, Visit } from '@/features/planning';
import { Moments } from '@/screens/plan/moments';
import { StyleSheet, View } from 'react-native';

import { SegmentedControl, Text, space } from '@/ui';

type Props = {
  stop: Stop;
  place: Place;
  canEdit: boolean;
  onVisit?: (visit?: Visit) => void;
};

const options = [
  { value: 'planned', label: 'Planned' },
  { value: 'arrived', label: 'Arrived' },
  { value: 'skipped', label: 'Skipped' },
];

export function VisitCard({ stop, place, canEdit, onVisit }: Props) {
  const photos = (usePhotos(stop.tripId).data ?? []).filter((photo) => photo.stopId === stop.id);
  const add = useAddPhotos(stop.tripId);

  return (
    <View style={styles.box}>
      {stop.source === 'check-in' ? (
        <Text variant="callout" tone="muted">
          Added from a check-in{stop.time ? ` at ${stop.time}` : ''}. It wasn&apos;t on the plan before.
        </Text>
      ) : null}
      {canEdit ? (
        <SegmentedControl
          options={options}
          value={stop.visit ?? 'planned'}
          onChange={(value) => onVisit?.(value === 'planned' ? undefined : (value as Visit))}
        />
      ) : (
        <Text variant="body" tone="muted">
          {stop.visit === 'arrived' ? 'Arrived' : stop.visit === 'skipped' ? 'Skipped' : 'Planned'}
        </Text>
      )}
      {stop.visit === 'arrived' && (photos.length > 0 || canEdit) ? (
        <Moments
          photos={photos}
          size={72}
          onAdd={
            canEdit
              ? (picked) =>
                  add.mutate(
                    picked.map((photo) => ({
                      ...photo,
                      stopId: stop.id,
                      lat: place.lat,
                      lng: place.lng,
                      takenAt: new Date().toISOString(),
                    })),
                  )
              : undefined
          }
          onOpen={(id) =>
            router.push({
              pathname: '/trip/[tripId]/photo/[photoId]',
              params: { tripId: stop.tripId, photoId: id },
            })
          }
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    gap: space.md,
  },
});
