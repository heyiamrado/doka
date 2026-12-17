import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { nearestCity, type Origin } from '@/features/planning';
import { usePlaceName } from '@/lib/geocode';
import { Button, MapButton, SpotMap, Text, radius, shadow, space, useTheme, type LatLng } from '@/ui';

type Props = {
  start: LatLng;
  onClose: () => void;
  onPick: (origin: Origin) => void;
  hint?: string;
  action?: string;
};

export function SpotPicker({
  start,
  onClose,
  onPick,
  hint = 'Move the map to put the pin on your start',
  action = 'Start here',
}: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [center, setCenter] = useState(start);
  const name = usePlaceName(center) || nearestCity(center).name;

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <View style={[styles.screen, { backgroundColor: colors.bg }]}>
        <SpotMap start={start} onMove={setCenter} />
        <View style={[styles.close, { top: insets.top + space.sm }]}>
          <MapButton icon={{ ios: 'xmark', android: 'close' }} label="Close map" onPress={onClose} />
        </View>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              boxShadow: shadow.sheet,
              marginBottom: insets.bottom + space.md,
            },
          ]}
        >
          <Text variant="caption" tone="muted">
            {hint}
          </Text>
          <Text variant="headline" numberOfLines={2}>
            {name}
          </Text>
          <Button title={action} onPress={() => onPick({ name, lat: center.lat, lng: center.lng })} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  close: {
    position: 'absolute',
    left: space.lg,
  },
  card: {
    gap: space.sm,
    marginHorizontal: space.lg,
    padding: space.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
  },
});
