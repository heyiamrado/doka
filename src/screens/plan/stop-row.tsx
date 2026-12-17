import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import { useIsActive, useReorderableDrag } from 'react-native-reorderable-list';

import type { Photo } from '@/features/journey';
import type { Place, Stop, Visit } from '@/features/planning';
import type { Leg } from '@/features/routing';
import type { Picked } from '@/lib/media';
import { formatMoney } from '@/domain/money';
import { Button, Icon, ProgressBar, Text, radius, shadow, space, useTheme } from '@/ui';

import { DistanceTag, useDistanceFrom } from '@/screens/stop/distance-tag';

import { LegLine } from './leg-line';
import { Moments } from './moments';

type Props = {
  stop: Stop;
  place: Place;
  number: number;
  leg?: Leg;
  isLast: boolean;
  isNext: boolean;
  currency: string;
  canEdit: boolean;
  actual: number;
  onPress: () => void;
  onVisit: (visit: Visit) => void;
  onNavigate: () => void;
  photos: Photo[];
  onAddPhotos: (picked: Picked[]) => void;
  onOpenPhoto: (id: string) => void;
};

export function StopRow(props: Props) {
  const { stop, place, number, leg, isLast, isNext, currency, canEdit, actual, photos } = props;
  const { colors } = useTheme();
  const distanceTo = useDistanceFrom();
  const drag = useReorderableDrag();
  const isActive = useIsActive();
  const startDrag = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    drag();
  };
  const isArrived = stop.visit === 'arrived';
  const isSkipped = stop.visit === 'skipped';
  const isAsking = isNext && canEdit;
  const hasPhotos = isArrived && (photos.length > 0 || canEdit);
  const short = (amount: number) => formatMoney(amount, currency, { compact: amount >= 100000 });
  const isOver = actual > stop.expectedCost;
  const dot = isArrived
    ? { backgroundColor: colors.success, borderColor: colors.success }
    : isNext
      ? { backgroundColor: colors.primary, borderColor: colors.primary }
      : { backgroundColor: colors.surface, borderColor: isSkipped ? colors.fill : colors.border };
  const status = isArrived ? ', arrived' : isSkipped ? ', skipped' : '';

  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View style={[styles.dot, dot]}>
          {isArrived ? (
            <Icon name={{ ios: 'checkmark', android: 'check' }} size={14} color={colors.onPrimary} />
          ) : (
            <Text variant="caption" tone={isNext ? 'onPrimary' : 'muted'} style={styles.number}>
              {number}
            </Text>
          )}
        </View>
        {isLast ? null : <View style={[styles.line, { borderColor: colors.sky }]} />}
      </View>
      <View style={styles.column}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: isNext ? colors.primary : colors.border,
              boxShadow: isActive ? shadow.sheet : undefined,
              opacity: isSkipped ? 0.6 : 1,
            },
          ]}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${number}. ${place.name}${stop.time ? ` at ${stop.time}` : ''}${status}`}
            accessibilityHint={canEdit ? 'Opens the stop. Long press to move' : 'Opens the stop'}
            onPress={props.onPress}
            onLongPress={canEdit ? startDrag : undefined}
            delayLongPress={250}
            style={({ pressed }) => [styles.body, { opacity: pressed && !isActive ? 0.6 : 1 }]}
          >
            <View style={styles.head}>
              <Text
                variant="headline"
                numberOfLines={2}
                style={[styles.name, isSkipped ? styles.struck : undefined]}
              >
                {place.name}
              </Text>
              <View style={styles.side}>
                {stop.time ? (
                  <Text variant="callout" tone="muted" style={styles.figure}>
                    {stop.time}
                  </Text>
                ) : null}
                {isArrived ? null : <DistanceTag metres={distanceTo(place)} />}
              </View>
            </View>
            {stop.notes || stop.source === 'check-in' ? (
              <View style={styles.meta}>
                {stop.source === 'check-in' ? (
                  <Icon
                    name={{ ios: 'mappin.and.ellipse', android: 'where_to_vote' }}
                    size={12}
                    color={colors.primary}
                  />
                ) : null}
                <Text variant="caption" tone="muted" numberOfLines={1} style={styles.name}>
                  {stop.notes ?? 'Added from a check-in'}
                </Text>
              </View>
            ) : null}
            {stop.expectedCost > 0 ? (
              <View style={styles.money}>
                <View style={styles.bar}>
                  <ProgressBar
                    ratio={actual / stop.expectedCost}
                    label={`Spent ${short(actual)} of ${short(stop.expectedCost)}`}
                  />
                </View>
                <Text variant="caption" tone={isOver ? 'danger' : 'muted'} style={styles.figure}>
                  {short(actual)} / {short(stop.expectedCost)}
                </Text>
              </View>
            ) : actual > 0 ? (
              <Text variant="caption" tone="muted">
                {short(actual)} spent
              </Text>
            ) : null}
          </Pressable>
          {isAsking ? (
            <View style={[styles.actions, { borderColor: colors.border }]}>
              <Button
                title="Skip"
                variant="ghost"
                size="sm"
                style={styles.action}
                onPress={() => props.onVisit('skipped')}
              />
              <Button
                title="Navigate"
                icon={{ ios: 'arrow.triangle.turn.up.right.diamond.fill', android: 'directions' }}
                variant="secondary"
                size="sm"
                style={styles.action}
                onPress={props.onNavigate}
              />
              <Button
                title="Arrived"
                size="sm"
                style={styles.action}
                onPress={() => props.onVisit('arrived')}
              />
            </View>
          ) : hasPhotos ? (
            <View style={[styles.actions, { borderColor: colors.border }]}>
              <Moments
                photos={photos}
                size={44}
                onAdd={canEdit ? props.onAddPhotos : undefined}
                onOpen={props.onOpenPhoto}
              />
            </View>
          ) : null}
        </View>
        {leg && !isLast ? (
          <View style={styles.leg}>
            <LegLine leg={leg} />
          </View>
        ) : (
          <View style={styles.gap} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  side: {
    alignItems: 'flex-end',
    gap: 2,
  },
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
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1.5,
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
    marginTop: space.xs,
  },
  column: {
    flex: 1,
  },
  card: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  body: {
    gap: space.xs,
    padding: space.md,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.sm,
  },
  name: {
    flex: 1,
  },
  figure: {
    fontVariant: ['tabular-nums'],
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
    marginTop: space.xs,
  },
  bar: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    gap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  action: {
    flex: 1,
  },
  leg: {
    paddingHorizontal: space.md,
  },
  gap: {
    height: space.md,
  },
});
