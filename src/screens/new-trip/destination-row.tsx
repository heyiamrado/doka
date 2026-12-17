import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import type { Destination, DestinationKind } from '@/features/planning';
import { Text, radius, space, useTheme, type TextTone } from '@/ui';

const kinds: Record<DestinationKind, { label: string; tone: TextTone }> = {
  country: { label: 'Country', tone: 'primary' },
  province: { label: 'Province', tone: 'success' },
  city: { label: 'City', tone: 'warning' },
};

const where = (item: Destination) =>
  item.kind === 'country'
    ? `Explore all of ${item.name}`
    : item.region && item.region !== item.name
      ? `${item.region}, ${item.country}`
      : item.country;

export function Flag({ flag, size = 40 }: { flag: string; size?: number }) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.flag,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: colors.fill },
      ]}
    >
      <Text style={{ fontSize: size * 0.55, lineHeight: size * 0.7 }}>{flag}</Text>
    </View>
  );
}

export function KindTag({ kind }: { kind: DestinationKind }) {
  const { colors } = useTheme();
  const { label, tone } = kinds[kind];
  const color = tone === 'primary' ? colors.primary : tone === 'success' ? colors.success : colors.warning;
  return (
    <View style={[styles.tag, { borderColor: color }]}>
      <Text variant="caption" tone={tone} style={styles.bold}>
        {label}
      </Text>
    </View>
  );
}

export function DestinationRow({ item, onPress }: { item: Destination; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.label}, ${kinds[item.kind].label}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.6 : 1 }]}
    >
      <Flag flag={item.flag} />
      <View style={styles.grow}>
        <Text variant="headline" numberOfLines={1}>
          {item.name}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {where(item)}
        </Text>
      </View>
      <KindTag kind={item.kind} />
    </Pressable>
  );
}

type ListProps = {
  items: Destination[];
  isLoading: boolean;
  isError: boolean;
  onPick: (item: Destination) => void;
};

export function DestinationList({ items, isLoading, isError, onPick }: ListProps) {
  const { colors } = useTheme();
  if (isLoading && items.length === 0)
    return <ActivityIndicator color={colors.primary} style={styles.wait} />;
  if (isError) {
    return (
      <Text variant="callout" tone="muted">
        Couldn’t load places. You can still type the name and continue.
      </Text>
    );
  }
  if (items.length === 0) {
    return (
      <Text variant="callout" tone="muted">
        No country, province or city by that name. Check the spelling, or keep it as typed.
      </Text>
    );
  }
  return (
    <View>
      {items.map((item) => (
        <DestinationRow key={item.id} item={item} onPress={() => onPick(item)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  flag: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tag: {
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: space.sm,
    paddingVertical: 2,
  },
  bold: {
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.sm,
  },
  grow: {
    flex: 1,
    gap: 2,
  },
  wait: {
    paddingVertical: space.lg,
  },
});
