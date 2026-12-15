import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePosition } from '@/features/journey';
import { useRoad } from '@/features/routing';
import { MapButton, RouteMap, type RouteMapProps, radius, space, useTheme } from '@/ui';

export function RouteView({ points, onSelect }: Omit<RouteMapProps, 'here'>) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const here = usePosition();
  const path = useRoad(points)?.path;
  const [isFull, setFull] = useState(false);

  const open = (id: string) => {
    setFull(false);
    onSelect?.(id);
  };

  return (
    <View style={styles.card}>
      <RouteMap points={points} here={here} path={path} onSelect={open} />
      <View style={styles.expand}>
        <MapButton
          icon={{ ios: 'arrow.up.left.and.arrow.down.right', android: 'open_in_full' }}
          label="Full screen map"
          onPress={() => setFull(true)}
        />
      </View>
      <Modal
        visible={isFull}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setFull(false)}
      >
        <View style={[styles.full, { backgroundColor: colors.bg }]}>
          <RouteMap points={points} here={here} path={path} onSelect={open} />
          <View style={[styles.close, { top: insets.top + space.sm }]}>
            <MapButton
              icon={{ ios: 'xmark', android: 'close' }}
              label="Close map"
              onPress={() => setFull(false)}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    marginHorizontal: space.lg,
    marginBottom: space.lg,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  expand: {
    position: 'absolute',
    top: space.md,
    right: space.md,
  },
  full: {
    flex: 1,
  },
  close: {
    position: 'absolute',
    left: space.lg,
  },
});
