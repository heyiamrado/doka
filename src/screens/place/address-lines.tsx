import { Linking, Pressable, StyleSheet, View } from 'react-native';

import type { Address } from '@/features/planning';
import { space, Text } from '@/ui';

const labels: [keyof Address, string][] = [
  ['street', 'Street'],
  ['village', 'Village'],
  ['commune', 'Commune · Sangkat'],
  ['district', 'District · Khan'],
  ['city', 'City'],
  ['province', 'Province'],
  ['postcode', 'Postal code'],
];

export const hasAddress = (address: Address) => labels.some(([key]) => address[key]);

export function AddressLines({ address }: { address: Address }) {
  return (
    <View style={styles.list}>
      {labels.map(([key, label]) =>
        address[key] ? (
          <View key={key} style={styles.row}>
            <Text variant="caption" tone="muted" style={styles.label}>
              {label}
            </Text>
            <Text variant="callout" style={styles.value}>
              {address[key]}
            </Text>
          </View>
        ) : null,
      )}
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Address data © OpenStreetMap contributors, open the licence"
        hitSlop={8}
        onPress={() => Linking.openURL('https://www.openstreetmap.org/copyright')}
        style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
      >
        <Text variant="caption" tone="muted">
          Address © OpenStreetMap contributors
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: space.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: space.md,
  },
  label: {
    width: 128,
  },
  value: {
    flex: 1,
  },
});
