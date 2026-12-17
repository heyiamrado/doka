import { Pressable, StyleSheet, View } from 'react-native';

import type { Candidate } from '@/features/gamification';
import { formatDistance } from '@/lib/units';
import { PlaceTile } from '@/screens/stop/place-tile';
import { Button, Icon, Text, space, useTheme } from '@/ui';

import { reasonText } from './reason';

type Props = {
  candidate: Candidate;
  number?: number;
  isBusy: boolean;
  onCheckIn: () => void;
  onOpen?: () => void;
};

export function CandidateRow({ candidate, number, isBusy, onCheckIn, onOpen }: Props) {
  const { colors } = useTheme();
  const { place, stop, distance, reason } = candidate;
  const block = reasonText(candidate);
  const detail = [
    stop
      ? `Planned${stop.time ? ` ${stop.time}` : ''}`
      : place.blurb
        ? '★ Featured'
        : number
          ? `#${number}`
          : 'Nearby',
    distance !== undefined ? formatDistance(distance) : undefined,
  ]
    .filter(Boolean)
    .join(' · ');
  const isDone = reason === 'duplicate';

  return (
    <Pressable
      accessibilityRole={onOpen ? 'button' : undefined}
      accessibilityHint={onOpen ? 'Opens place details' : undefined}
      disabled={!onOpen}
      onPress={onOpen}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      <PlaceTile category={place.category} size={44} />
      <View style={styles.text}>
        <Text variant="headline" numberOfLines={1}>
          {place.name}
        </Text>
        <Text variant="caption" tone="muted">
          {detail}
        </Text>
        {block ? (
          <View style={styles.reason} accessible accessibilityLabel={block.spoken}>
            <Icon
              name={
                isDone
                  ? { ios: 'checkmark.circle.fill', android: 'check_circle' }
                  : { ios: 'exclamationmark.circle', android: 'error_outline' }
              }
              size={14}
              color={isDone ? colors.success : colors.warning}
            />
            <Text variant="caption" tone={isDone ? 'success' : 'warning'} style={styles.text}>
              {block.title}
            </Text>
          </View>
        ) : null}
      </View>
      {reason ? null : (
        <Button title="Check in" variant="secondary" size="sm" loading={isBusy} onPress={onCheckIn} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
  },
  text: {
    flex: 1,
    gap: 2,
  },
  reason: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.xs,
    marginTop: 2,
  },
});
