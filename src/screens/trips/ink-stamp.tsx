import { StyleSheet, View } from 'react-native';

import { Text } from '@/ui';

type Props = {
  top: string;
  bottom: string;
  color: string;
  tilt?: number;
  size?: number;
};

export function InkStamp({ top, bottom, color, tilt = -14, size = 74 }: Props) {
  return (
    <View
      style={[
        styles.stamp,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderColor: color,
          transform: [{ rotate: `${tilt}deg` }],
        },
      ]}
    >
      <View style={[styles.inner, { borderColor: color, borderRadius: size / 2 }]} />
      <Text variant="caption" style={[styles.ink, { color }]}>
        {top}
      </Text>
      <Text variant="caption" style={[styles.ink, { color }]}>
        {bottom}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stamp: {
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.85,
  },
  inner: {
    ...StyleSheet.absoluteFill,
    margin: 4,
    borderWidth: 1,
    opacity: 0.5,
  },
  ink: {
    fontWeight: '800',
    letterSpacing: 1,
    fontSize: 11,
  },
});
