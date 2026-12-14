import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import { useIsActive, useReorderableDrag } from 'react-native-reorderable-list';

import type { Photo } from '@/features/journey';
import type { Place, Stop, Visit } from '@/features/planning';
import type { Picked } from '@/lib/media';
import { formatMoney } from '@/domain/money';
import { PlaceTile } from '@/screens/stop/place-tile';
import { Icon, ProgressBar, Text, radius, shadow, space, useTheme } from '@/ui';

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
  photos: Photo[];
  onAddPhotos: (picked: Picked[]) => void;
  onOpenPhoto: (id: string) => void;
};

export function StopRow(props: Props) {
  const { stop, place, number, isLast, isDue, currency, canEdit, actual, photos } = props;
  const { colors } = useTheme();
  const drag = useReorderableDrag();
  const isActive = useIsActive();
  const startDrag = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    drag();
  };
  const isArrived = stop.visit === 'arrived';
  const isSkipped = stop.visit === 'skipped';
  const short = (amount: number) => formatMoney(amount, currency, { compact: amount >= 100000 });
  const hasBudget = stop.expectedCost > 0;
  const isOver = actual > stop.expectedCost;
  const money = hasBudget
    ? `${short(actual)} / ${short(stop.expectedCost)}`
    : actual > 0
      ? short(actual)
      : 'Free';
  const isAsking = isDue && !stop.visit && canEdit;
  const dotColor = isArrived ? colors.success : isSkipped ? colors.fill : colors.primary;

  return (
    <View style={styles.row}>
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
        accessibilityLabel={`${number}. ${place.name}${stop.time ? ` at ${stop.time}` : ''}${isArrived ? ', arrived' : isSkipped ? ', skipped' : ''}${stop.source === 'check-in' ? ', added from a check-in' : ''}`}
        accessibilityHint={canEdit ? 'Long press to move' : undefined}
        onPress={props.onPress}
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
            <View style={styles.meta}>
              {stop.source === 'check-in' ? (
                <Icon
                  name={{ ios: 'mappin.and.ellipse', android: 'where_to_vote' }}
                  size={12}
                  color={colors.primary}
                />
              ) : null}
              {stop.time ? (
                <Text variant="caption" tone="muted">
                  {stop.time}
                </Text>
              ) : null}
              {hasBudget ? null : (
                <Text variant="caption" tone="muted">
                  {stop.time ? `· ${money}` : money}
                </Text>
              )}
            </View>
            {hasBudget ? (
              <View style={styles.money}>
                <View style={styles.bar}>
                  <ProgressBar
                    ratio={actual / stop.expectedCost}
                    label={`Spent ${short(actual)} of ${short(stop.expectedCost)}`}
                  />
                </View>
                <Text variant="caption" tone={isOver ? 'warning' : 'muted'} style={styles.amount}>
                  {money}
                </Text>
              </View>
            ) : null}
          </View>
          {isAsking ? (
            <View style={styles.ask}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Mark ${place.name} arrived`}
                onPress={() => props.onVisit('arrived')}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.visit,
                  { backgroundColor: colors.success, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Icon name={{ ios: 'checkmark', android: 'check' }} size={16} color={colors.onPrimary} />
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Mark ${place.name} skipped`}
                onPress={() => props.onVisit('skipped')}
                hitSlop={6}
                style={({ pressed }) => [
                  styles.visit,
                  { backgroundColor: colors.fill, opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Icon name={{ ios: 'xmark', android: 'close' }} size={14} color={colors.textMuted} />
              </Pressable>
            </View>
          ) : null}
        </View>

        {isArrived && (photos.length > 0 || canEdit) ? (
          <Moments
            photos={photos}
            size={48}
            onAdd={canEdit ? props.onAddPhotos : undefined}
            onOpen={props.onOpenPhoto}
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
  struck: {
    textDecorationLine: 'line-through',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  money: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginTop: 4,
  },
  bar: {
    flex: 1,
  },
  amount: {
    fontVariant: ['tabular-nums'],
  },
  ask: {
    flexDirection: 'row',
    gap: space.sm,
  },
  visit: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
