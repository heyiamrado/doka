import { StyleSheet, View } from 'react-native';

import type { Origin } from '@/features/planning';
import type { Leg } from '@/features/routing';
import { Icon, Text, space, useTheme } from '@/ui';

import { LegLine } from './leg-line';

export function StartRow({ origin, leg }: { origin: Origin; leg?: Leg }) {
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.rail}>
        <View style={[styles.dot, { backgroundColor: colors.primarySoft }]}>
          <Icon name={{ ios: 'house.fill', android: 'home' }} size={14} color={colors.primary} />
        </View>
        <View style={[styles.line, { borderColor: colors.sky }]} />
      </View>
      <View style={styles.text}>
        <Text variant="callout" tone="muted" accessibilityLabel={`Trip starts from ${origin.name}`}>
          Starting from <Text variant="callout">{origin.name}</Text>
        </Text>
        {leg ? <LegLine leg={leg} /> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: space.sm,
  },
  rail: {
    width: 28,
    alignItems: 'center',
  },
  dot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  line: {
    flex: 1,
    minHeight: space.md,
    borderLeftWidth: 2,
    borderStyle: 'dashed',
    marginTop: space.xs,
  },
  text: {
    flex: 1,
    paddingTop: 5,
    paddingBottom: space.sm,
  },
});
