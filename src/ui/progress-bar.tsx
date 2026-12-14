import { View } from 'react-native';

import { radius, useTheme, type Colors } from './theme';

type Props = {
  ratio: number;
  label: string;
  steady?: boolean;
};

const colorFor = (ratio: number): keyof Colors => {
  if (ratio > 1) return 'danger';
  if (ratio >= 0.8) return 'warning';
  return 'primary';
};

export function ProgressBar({ ratio, label, steady }: Props) {
  const { colors } = useTheme();
  const width = `${Math.min(Math.max(ratio, 0), 1) * 100}%` as const;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(ratio * 100) }}
      style={{ height: 8, borderRadius: radius.pill, backgroundColor: colors.fill, overflow: 'hidden' }}
    >
      <View
        style={{
          width,
          height: '100%',
          borderRadius: radius.pill,
          backgroundColor: colors[steady ? 'primary' : colorFor(ratio)],
        }}
      />
    </View>
  );
}
