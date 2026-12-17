import { Pressable, StyleSheet, View } from 'react-native';

import type { Candidate } from '@/features/gamification';
import { formatDistance } from '@/lib/units';
import { reasonText } from '@/screens/check-in/reason';
import { Button, Icon, Text, space, useTheme } from '@/ui';

type Props = {
  candidate: Candidate;
  isLast: boolean;
  isBusy: boolean;
  onCheckIn: () => void;
  onOpen: () => void;
};

export function PlanRow({ candidate, isLast, isBusy, onCheckIn, onOpen }: Props) {
  const { colors } = useTheme();
  const { place, stop, distance, reason } = candidate;
  const isDone = reason === 'duplicate';
  const block = reasonText(candidate);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens place details"
      onPress={onOpen}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      <Text variant="headline" style={[styles.time, { color: isDone ? colors.textMuted : colors.text }]}>
        {stop?.time ?? '--:--'}
      </Text>
      <View style={styles.rail}>
        <View
          style={[
            styles.dot,
            isDone
              ? { backgroundColor: colors.success, borderColor: colors.success }
              : { borderColor: colors.primary, backgroundColor: colors.bg },
          ]}
        >
          {isDone ? (
            <Icon name={{ ios: 'checkmark', android: 'check' }} size={10} color={colors.onPrimary} />
          ) : null}
        </View>
        {isLast ? null : <View style={[styles.line, { borderColor: colors.border }]} />}
      </View>
      <View style={styles.body}>
        <Text variant="headline" numberOfLines={1} style={isDone ? { color: colors.textMuted } : undefined}>
          {place.name}
        </Text>
        <Text variant="caption" tone={block && !isDone ? 'warning' : 'muted'} numberOfLines={1}>
          {block && !isDone
            ? block.title
            : [
                distance !== undefined ? formatDistance(distance) : undefined,
                isDone ? 'Checked in' : undefined,
              ]
                .filter(Boolean)
                .join(' · ')}
        </Text>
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
    alignItems: 'flex-start',
    gap: space.md,
    minHeight: 64,
  },
  time: {
    width: 52,
    fontVariant: ['tabular-nums'],
  },
  rail: {
    width: 14,
    alignItems: 'center',
    alignSelf: 'stretch',
    paddingTop: 4,
  },
  dot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    flex: 1,
    width: 0,
    borderLeftWidth: 1.5,
    borderStyle: 'dashed',
    marginTop: 4,
  },
  body: {
    flex: 1,
    gap: 2,
    paddingBottom: space.md,
  },
});
