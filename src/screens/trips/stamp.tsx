import { StyleSheet, View } from 'react-native';

import { Text, legColors, radius } from '@/ui';

export const colorFor = (id: string) =>
  legColors[[...id].reduce((sum, char) => sum + char.charCodeAt(0), 0) % legColors.length] ?? legColors[0];

export const codeOf = (place: string) =>
  place
    .replace(/[^a-z]/gi, '')
    .slice(0, 3)
    .toUpperCase() || 'TRP';

export function Stamp({ id, destination, size = 56 }: { id: string; destination: string; size?: number }) {
  const code = codeOf(destination);
  return (
    <View style={[styles.stamp, { width: size, height: size, backgroundColor: colorFor(id) }]}>
      <Text variant="headline" tone="onPrimary" style={styles.code}>
        {code}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stamp: {
    borderRadius: radius.md,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  code: {
    letterSpacing: 1,
  },
});
