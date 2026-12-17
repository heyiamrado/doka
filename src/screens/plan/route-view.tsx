import { getDistance } from 'geolib';
import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePosition } from '@/features/journey';
import { useRoad } from '@/features/routing';
import { formatDistance } from '@/lib/units';
import {
  Button,
  IconButton,
  MapButton,
  RouteMap,
  Text,
  radius,
  shadow,
  space,
  useTheme,
  type MapPoint,
} from '@/ui';

type Props = {
  points: MapPoint[];
  describe: (id: string) => string;
  onOpen: (id: string) => void;
  onNavigate: (id: string) => void;
};

const navigateIcon = { ios: 'arrow.triangle.turn.up.right.diamond.fill', android: 'directions' } as const;

export function RouteView({ points, describe, onOpen, onNavigate }: Props) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const here = usePosition();
  const path = useRoad(points)?.path;
  const [isFull, setFull] = useState(false);
  const [selected, setSelected] = useState<string>();
  const point = points.find((item) => item.id === selected);

  const select = (id: string) => setSelected(id === 'origin' ? undefined : id);
  const leave = (action: (id: string) => void) => () => {
    if (!point) return;
    setFull(false);
    action(point.id);
  };

  const card = point ? (
    <View
      style={[
        styles.sheet,
        { backgroundColor: colors.surface, borderColor: colors.border, boxShadow: shadow.raised },
      ]}
    >
      <View style={styles.head}>
        <View style={styles.grow}>
          <Text variant="headline" numberOfLines={1}>
            {point.label}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {[describe(point.id), here ? `${formatDistance(getDistance(here, point))} away` : undefined]
              .filter(Boolean)
              .join(' · ')}
          </Text>
        </View>
        <IconButton
          icon={{ ios: 'xmark', android: 'close' }}
          label="Close"
          onPress={() => setSelected(undefined)}
        />
      </View>
      <View style={styles.actions}>
        <Button title="Details" variant="secondary" style={styles.grow} onPress={leave(onOpen)} />
        <Button title="Navigate" icon={navigateIcon} style={styles.grow} onPress={leave(onNavigate)} />
      </View>
    </View>
  ) : null;

  return (
    <View style={styles.card}>
      <RouteMap points={points} here={here} path={path} onSelect={select} />
      <View style={styles.expand}>
        <MapButton
          icon={{ ios: 'arrow.up.left.and.arrow.down.right', android: 'open_in_full' }}
          label="Full screen map"
          onPress={() => setFull(true)}
        />
      </View>
      {isFull ? null : card}
      <Modal
        visible={isFull}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setFull(false)}
      >
        <View style={[styles.full, { backgroundColor: colors.bg }]}>
          <RouteMap points={points} here={here} path={path} onSelect={select} />
          <View style={[styles.close, { top: insets.top + space.sm }]}>
            <MapButton
              icon={{ ios: 'xmark', android: 'close' }}
              label="Close map"
              onPress={() => setFull(false)}
            />
          </View>
          {card ? <View style={{ paddingBottom: insets.bottom }}>{card}</View> : null}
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
  sheet: {
    position: 'absolute',
    left: space.sm,
    right: space.sm,
    bottom: space.sm,
    padding: space.md,
    gap: space.md,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  grow: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
  },
});
