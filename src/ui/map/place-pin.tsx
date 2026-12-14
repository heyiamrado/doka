import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { gold, useTheme } from '../theme';

const tip = 6;

export const pinSize = (isFeatured?: boolean) => (isFeatured ? 40 : 32);
export const pinHeight = (isFeatured?: boolean) => pinSize(isFeatured) + tip;

export function PlacePin({ glyph, isFeatured }: { glyph: ReactNode; isFeatured?: boolean }) {
  const { colors } = useTheme();
  const fill = isFeatured ? gold.base : colors.primary;
  const size = pinSize(isFeatured);
  return (
    <View style={styles.pin}>
      <View
        style={[
          styles.bubble,
          { width: size, height: size, borderRadius: size / 2, backgroundColor: fill },
          isFeatured ? styles.foil : null,
        ]}
      >
        {glyph}
      </View>
      <View style={[styles.tip, { borderTopColor: isFeatured ? gold.deep : colors.primary }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  pin: {
    alignItems: 'center',
  },
  bubble: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2.5,
    borderColor: '#ffffff',
  },
  foil: {
    backgroundImage: gold.foil,
  },
  tip: {
    width: 0,
    height: 0,
    marginTop: -2,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: tip + 2,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
