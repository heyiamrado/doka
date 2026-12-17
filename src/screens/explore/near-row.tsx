import { Pressable, StyleSheet, View } from 'react-native';

import type { Candidate } from '@/features/gamification';
import { reasonText } from '@/screens/check-in/reason';
import { categories } from '@/screens/stop/category';
import { Button, Text, space, useTheme } from '@/ui';

type Props = {
  candidate: Candidate;
  isBusy: boolean;
  onCheckIn: () => void;
  onOpen: () => void;
};

function split(meters?: number) {
  if (meters === undefined) return { value: '—', unit: '' };
  if (meters < 1000) return { value: String(Math.round(meters)), unit: 'm' };
  return { value: (meters / 1000).toFixed(meters < 10000 ? 1 : 0), unit: 'km' };
}

export function NearRow({ candidate, isBusy, onCheckIn, onOpen }: Props) {
  const { colors } = useTheme();
  const { place, distance, reason } = candidate;
  const away = split(distance);
  const block = reasonText(candidate);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens place details"
      onPress={onOpen}
      style={({ pressed }) => [styles.row, { borderColor: colors.border, opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={styles.away}>
        <Text style={[styles.value, { color: colors.text }]}>{away.value}</Text>
        <Text variant="caption" tone="muted">
          {away.unit}
        </Text>
      </View>
      <View style={styles.body}>
        <Text variant="headline" numberOfLines={1}>
          {place.name}
        </Text>
        <Text
          variant="caption"
          tone={block && reason !== 'duplicate' ? 'warning' : 'muted'}
          numberOfLines={1}
        >
          {block ? block.title : categories[place.category].label}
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
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  away: {
    width: 64,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  value: {
    fontSize: 22,
    lineHeight: 26,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  body: {
    flex: 1,
    gap: 2,
  },
});
