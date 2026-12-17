import { useId, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, Path, Stop } from 'react-native-svg';

import { gold, useTheme } from '../theme';

export const pinSize = (isFeatured?: boolean) => (isFeatured ? 42 : 34);

export const pinHeight = (isFeatured?: boolean) => Math.round(pinSize(isFeatured) * 1.3);

const drop = (width: number, height: number) => {
  const middle = width / 2;
  const radius = middle - 2;
  return [
    `M ${middle} ${height - 1}`,
    `C ${middle - radius * 0.35} ${height - radius * 0.75} ${2} ${middle + radius * 0.75} ${2} ${middle}`,
    `A ${radius} ${radius} 0 1 1 ${width - 2} ${middle}`,
    `C ${width - 2} ${middle + radius * 0.75} ${middle + radius * 0.35} ${height - radius * 0.75} ${middle} ${height - 1}`,
    'Z',
  ].join(' ');
};

type Props = {
  glyph: ReactNode;
  isFeatured?: boolean;
  hasShadow?: boolean;
};

export function PinShadow({ isFeatured }: { isFeatured?: boolean }) {
  const width = pinSize(isFeatured) * 0.55;
  return <View style={[styles.shadow, { width, height: width / 3.2, borderRadius: width }]} />;
}

export function PlacePin({ glyph, isFeatured, hasShadow = true }: Props) {
  const { colors } = useTheme();
  const id = useId();
  const width = pinSize(isFeatured);
  const height = pinHeight(isFeatured);
  const fill = isFeatured ? gold.base : colors.primary;
  const shape = drop(width, height);
  return (
    <View style={{ width, height }}>
      {hasShadow ? (
        <View style={styles.ground}>
          <PinShadow isFeatured={isFeatured} />
        </View>
      ) : null}
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id={`${id}-sheen`} x1="0" y1="0" x2="0.4" y2="1">
            <Stop offset="0" stopColor="#ffffff" stopOpacity={0.35} />
            <Stop offset="0.45" stopColor="#ffffff" stopOpacity={0} />
            <Stop offset="1" stopColor="#000000" stopOpacity={0.22} />
          </LinearGradient>
        </Defs>
        <Path d={shape} fill={fill} />
        <Path d={shape} fill={`url(#${id}-sheen)`} stroke="#ffffff" strokeWidth={2.5} />
        <Ellipse
          cx={width * 0.36}
          cy={width * 0.27}
          rx={width * 0.13}
          ry={width * 0.07}
          fill="#ffffff"
          opacity={0.45}
          transform={`rotate(-30 ${width * 0.36} ${width * 0.27})`}
        />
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
