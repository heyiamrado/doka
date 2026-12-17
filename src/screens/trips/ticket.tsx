import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/ui';

const notch = 22;

export function Dashes({
  color,
  vertical,
  count = 12,
}: {
  color: string;
  vertical?: boolean;
  count?: number;
}) {
  return (
    <View style={[styles.dashes, vertical ? styles.column : styles.row]}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={[vertical ? styles.dashV : styles.dashH, { backgroundColor: color }]} />
      ))}
    </View>
  );
}

export function Tear({ vertical }: { vertical?: boolean }) {
  const { colors } = useTheme();
  const hole = [styles.notch, { backgroundColor: colors.bg, borderColor: colors.border }];
  return vertical ? (
    <View style={styles.tearV}>
      <View style={[hole, styles.top]} />
      <Dashes color={colors.border} vertical count={9} />
      <View style={[hole, styles.bottom]} />
    </View>
  ) : (
    <View style={styles.tearH}>
      <View style={[hole, styles.left]} />
      <View style={[hole, styles.right]} />
    </View>
  );
}

const styles = StyleSheet.create({
  dashes: {
    flex: 1,
    justifyContent: 'space-between',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  column: {
    alignItems: 'center',
    paddingVertical: notch / 2 + 6,
  },
  dashH: {
    width: 6,
    height: 1.5,
    borderRadius: 1,
  },
  dashV: {
    width: 1.5,
    height: 6,
    borderRadius: 1,
  },
  notch: {
    position: 'absolute',
    width: notch,
    height: notch,
    borderRadius: notch / 2,
    borderWidth: StyleSheet.hairlineWidth,
  },
  tearH: {
    height: 0,
    zIndex: 1,
  },
  left: {
    left: -notch / 2,
    top: -notch / 2,
  },
  right: {
    right: -notch / 2,
    top: -notch / 2,
  },
  tearV: {
    width: notch,
    alignSelf: 'stretch',
  },
  top: {
    top: -notch / 2,
  },
  bottom: {
    bottom: -notch / 2,
  },
});
