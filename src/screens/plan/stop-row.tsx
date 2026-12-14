import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import { useIsActive, useReorderableDrag } from 'react-native-reorderable-list';

import type { Place, Stop, Visit } from '@/features/planning';
import { formatMoney } from '@/domain/money';
import { PlaceTile } from '@/screens/stop/place-tile';
import { categories } from '@/screens/stop/category';
import { Chip, Icon, ProgressBar, Text, radius, shadow, space, useTheme } from '@/ui';

import { Moments } from './moments';

type Props = {
  stop: Stop;
  place: Place;
  number: number;
  isLast: boolean;
  isDue: boolean;
  currency: string;
  canEdit: boolean;
  actual: number;
  onPress: () => void;
  onVisit: (visit: Visit) => void;
  onMoments: (uris: string[]) => void;
};

export function StopRow(props: Props) {
  const { stop, place, number, isLast, isDue, currency, canEdit, actual, onPress, onVisit, onMoments } =
    props;
  const { colors } = useTheme();
  const drag = useReorderableDrag();
  const isActive = useIsActive();
  const startDrag = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    drag();
  };
  const isArrived = stop.visit === 'arrived';
  const isSkipped = stop.visit === 'skipped';
  const moments = stop.moments ?? [];
  const cost = stop.expectedCost ? formatMoney(stop.expectedCost, currency) : 'Free';
  const detail = [categories[place.category].label, cost].join(' · ');
  const short = (amount: number) => formatMoney(amount, currency, { compact: amount >= 100000 });
  const dotColor = isArrived ? colors.success : isSkipped ? colors.fill : colors.primary;

  return (
    <View style={styles.row}>
      <Text variant="caption" tone="muted" style={styles.time}>
        {stop.time ?? ''}
      </Text>
      <View style={styles.rail}>
        <View style={[styles.dot, { backgroundColor: dotColor }]}>
          {isArrived ? (
            <Icon name={{ ios: 'checkmark', android: 'check' }} size={14} color={colors.onPrimary} />
          ) : (
            <Text variant="caption" tone={isSkipped ? 'muted' : 'onPrimary'} style={styles.number}>
              {number}
            </Text>
          )}
        </View>
        {isLast ? null : <View style={[styles.line, { borderColor: colors.sky }]} />}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${number}. ${place.name}${stop.time ? ` at ${stop.time}` : ''}${isArrived ? ', arrived' : isSkipped ? ', skipped' : ''}`}
        accessibilityHint={canEdit ? 'Long press to move' : undefined}
        onPress={onPress}
        onLongPress={canEdit ? startDrag : undefined}
        delayLongPress={250}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: colors.surface,
            boxShadow: isActive ? shadow.sheet : shadow.card,
            opacity: pressed && !isActive ? 0.7 : isSkipped ? 0.6 : 1,
          },
        ]}
      >
        <View style={styles.head}>
          <PlaceTile category={place.category} size={40} />
          <View style={styles.text}>
            <Text variant="headline" numberOfLines={1} style={isSkipped ? styles.struck : undefined}>
              {place.name}
            </Text>
            <Text variant="caption" tone="muted" numberOfLines={1}>
              {detail}
              {stop.visit ? (
                <Text variant="caption" tone={isArrived ? 'success' : 'muted'} style={styles.status}>
                  {isArrived ? '  ✓ Arrived' : '  Skipped'}
                </Text>
              ) : null}
            </Text>
          </View>
        </View>

        {actual > 0 ? (
          <View style={styles.spend}>
            <View style={styles.text}>
              <ProgressBar
                ratio={stop.expectedCost ? actual / stop.expectedCost : 1.01}
                label={`${formatMoney(actual, currency)} spent of ${cost} planned`}
              />
            </View>
            <Text
              variant="caption"
              tone={actual > stop.expectedCost ? 'warning' : 'muted'}
              numberOfLines={1}
              style={styles.amount}
            >
              {short(actual)} / {stop.expectedCost ? short(stop.expectedCost) : 'Free'}
            </Text>
          </View>
        ) : null}

        {isDue && !stop.visit && canEdit ? (
          <View style={styles.ask}>
            <Text variant="callout" tone="muted" style={styles.text}>
              Made it?
            </Text>
            <Chip label="Arrived" onPress={() => onVisit('arrived')} />
            <Chip label="Skipped" onPress={() => onVisit('skipped')} />
          </View>
        ) : null}

        {isArrived && (moments.length > 0 || canEdit) ? (
          <Moments
            uris={moments}
            size={48}
            onAdd={canEdit ? (uris) => onMoments([...moments, ...uris]) : undefined}
          />
        ) : null}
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
    gap: space.md,
    padding: space.md,
    marginBottom: space.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  status: {
    fontWeight: '700',
  },
  struck: {
    textDecorationLine: 'line-through',
  },
  spend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  amount: {
    fontVariant: ['tabular-nums'],
  },
  ask: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
});
