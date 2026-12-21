import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { gold, useTheme } from '../theme';

export const pinSize = (isFeatured?: boolean) => (isFeatured ? 42 : 34);

export const pinHeight = (isFeatured?: boolean) => Math.round(pinSize(isFeatured) * 1.3);

const drop = (width: number, height: number) => {
  const middle = width / 2;
  const radius = middle - 2;
  const tip = height - 1 - middle;
  const angle = Math.asin(radius / tip);
  const dx = radius * Math.cos(angle);
  const dy = radius * Math.sin(angle);
  return `M${middle} ${height - 1}L${middle - dx} ${middle + dy}A${radius} ${radius} 0 1 1 ${middle + dx} ${middle + dy}Z`;
};

type Props = {
  glyph: ReactNode;
  tint?: string;
  isFeatured?: boolean;
  hasShadow?: boolean;
};

export function PinShadow({ isFeatured }: { isFeatured?: boolean }) {
  const width = pinSize(isFeatured) * 0.55;
  return <View style={[styles.shadow, { width, height: width / 3.2, borderRadius: width }]} />;
}

export function PlacePin({ glyph, tint, isFeatured, hasShadow = true }: Props) {
  const { colors } = useTheme();
  const width = pinSize(isFeatured);
  const height = pinHeight(isFeatured);
  const fill = tint ?? (isFeatured ? gold.base : colors.primary);
  const shape = drop(width, height);
  return (
    <View style={{ width, height }}>
      {hasShadow ? (
        <View style={styles.ground}>
          <PinShadow isFeatured={isFeatured} />
        </View>
      ) : null}
      <Svg width={width} height={height}>
        <Path d={shape} fill={fill} stroke="#ffffff" strokeWidth={2.5} />
      </Svg>
      <View style={[styles.glyph, { width, height: width }]}>{glyph}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  glyph: {
    position: 'absolute',
    top: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ground: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: -4,
    alignItems: 'center',
  },
  shadow: {
    backgroundColor: 'rgba(15, 23, 42, 0.28)',
  },
});
