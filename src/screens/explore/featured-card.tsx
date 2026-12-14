import { StyleSheet, View } from 'react-native';

import { basePoints, type Candidate } from '@/features/gamification';
import type { PlaceCategory } from '@/features/planning';
import { formatDistance } from '@/lib/units';
import { reasonText } from '@/screens/check-in/reason';
import { PlaceIcon } from '@/screens/stop/place-icon';
import { Button, Icon, Text, glass, legColors, radius, shadow, space } from '@/ui';

const tint: Record<PlaceCategory, string> = {
  landmark: legColors[0],
  museum: legColors[4],
  nature: legColors[3],
  viewpoint: legColors[1],
  food: legColors[5],
  shopping: legColors[2],
  other: legColors[0],
};

const ink = { color: glass.light.ink };

type Props = {
  candidate: Candidate;
  isBusy: boolean;
  onCheckIn: () => void;
};

export function FeaturedCard({ candidate, isBusy, onCheckIn }: Props) {
  const { place, distance, reason } = candidate;
  const color = tint[place.category];
  const block = reasonText(candidate);
  const status = block ? block.title : distance !== undefined ? `${formatDistance(distance)} away` : 'Nearby';

  return (
    <View
      style={[
        styles.card,
        {
          boxShadow: shadow.raised,
          backgroundImage: `linear-gradient(150deg, ${color} 0%, ${color}CC 55%, #0B1020 140%)`,
        },
      ]}
    >
      <View style={styles.watermark} pointerEvents="none">
        <PlaceIcon category={place.category} color="rgba(255, 255, 255, 0.22)" size={132} />
      </View>
      <View style={styles.scrim} pointerEvents="none" />
      <View style={styles.top}>
        <View style={styles.tag}>
          <Icon name={{ ios: 'star.fill', android: 'star' }} size={12} color={ink.color} />
          <Text variant="caption" style={[styles.tagText, ink]}>
            FEATURED
          </Text>
        </View>
        <View style={styles.tag}>
          <Text variant="caption" style={[styles.tagText, ink]}>
            +{basePoints[place.category]} pts
          </Text>
        </View>
      </View>
      <View
        style={styles.bottom}
        accessible
        accessibilityLabel={`${place.name}. ${place.blurb ?? ''}. ${status}`}
      >
        <Text variant="title" numberOfLines={2} style={ink}>
          {place.name}
        </Text>
        {place.blurb ? (
          <Text variant="callout" numberOfLines={2} style={[ink, styles.soft]}>
            {place.blurb}
          </Text>
        ) : null}
      </View>
      <View style={styles.footer}>
        <Text variant="caption" numberOfLines={1} style={[ink, styles.soft, styles.grow]}>
          {status}
        </Text>
        {reason ? null : (
          <Button title="Check in" size="sm" variant="secondary" loading={isBusy} onPress={onCheckIn} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 270,
    height: 230,
    borderRadius: radius.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
    padding: space.lg,
    gap: space.sm,
  },
  watermark: {
    position: 'absolute',
    right: -18,
    top: 34,
    transform: [{ rotate: '-12deg' }],
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundImage: 'linear-gradient(180deg, transparent 35%, rgba(11, 16, 32, 0.6) 100%)',
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  tagText: {
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  bottom: {
    flex: 1,
    justifyContent: 'flex-end',
    gap: space.xs,
  },
  soft: {
    opacity: 0.9,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 36,
  },
  grow: {
    flex: 1,
  },
});
