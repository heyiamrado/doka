import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import { useIsActive, useReorderableDrag } from 'react-native-reorderable-list';

import type { Place, Stop } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { PlaceTile } from '@/screens/stop/place-tile';
import { categories } from '@/screens/stop/category';
import { Pill, Text, radius, shadow, space, useTheme } from '@/ui';

type Props = {
  stop: Stop;
  place: Place;
  number: number;
  isLast: boolean;
  currency: string;
  canEdit: boolean;
  actual: number;
  onPress: () => void;
};

export function StopRow({ stop, place, number, isLast, currency, canEdit, actual, onPress }: Props) {
  const { colors } = useTheme();
  const drag = useReorderableDrag();
  const isActive = useIsActive();
  const startDrag = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    drag();
  };
  const cost = stop.expectedCost ? formatMoney(stop.expectedCost, currency) : 'Free';
  const detail = [categories[place.category].label, cost, stop.notes].filter(Boolean).join(' · ');

  return (
    <View style={styles.row}>
      <Text variant="caption" tone="muted" style={styles.time}>
        {stop.time ?? ''}
      </Text>
      <View style={styles.rail}>
        <View style={[styles.dot, { backgroundColor: colors.primary }]}>
          <Text variant="caption" tone="onPrimary" style={styles.number}>
            {number}
          </Text>
        </View>
        {isLast ? null : <View style={[styles.line, { borderColor: colors.sky }]} />}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${number}. ${place.name}${stop.time ? ` at ${stop.time}` : ''}`}
        accessibilityHint={canEdit ? 'Long press to move' : undefined}
        onPress={onPress}
        onLongPress={canEdit ? startDrag : undefined}
        delayLongPress={250}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.surface,
            boxShadow: isActive ? shadow.sheet : shadow.card,
            opacity: pressed && !isActive ? 0.7 : 1,
          },
        ]}
      >
        <PlaceTile category={place.category} size={40} />
        <View style={styles.text}>
          <Text variant="headline" numberOfLines={1}>
            {place.name}
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            {detail}
          </Text>
          {actual > 0 ? (
            <View style={styles.pill}>
              <Pill
                label={`${formatMoney(actual, currency)} spent / ${cost} planned`}
                tone={actual > stop.expectedCost ? 'warning' : 'success'}
              />
            </View>
          ) : null}
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: space.lg,
    gap: space.sm,
  },
  time: {
    width: 40,
    paddingTop: space.lg,
    fontVariant: ['tabular-nums'],
  },
  rail: {
    width: 28,
    alignItems: 'center',
    paddingTop: space.md,
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  number: {
    fontWeight: '800',
  },
  line: {
    flex: 1,
    borderLeftWidth: 2,
    borderStyle: 'dashed',
    marginVertical: space.xs,
  },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.md,
    marginBottom: space.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  pill: {
    flexDirection: 'row',
    marginTop: space.xs,
  },
});
