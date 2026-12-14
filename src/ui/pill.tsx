import { StyleSheet, View } from 'react-native';

import { Text } from './text';
import { radius, space, useTheme } from './theme';

type Tone = 'primary' | 'neutral' | 'success' | 'warning' | 'danger';

type Props = {
  label: string;
  tone?: Tone;
};

export function Pill({ label, tone = 'neutral' }: Props) {
  const { colors } = useTheme();
  const look = {
    primary: { background: colors.primarySoft, text: colors.primary },
    neutral: { background: colors.fill, text: colors.textMuted },
    success: { background: colors.fill, text: colors.success },
    warning: { background: colors.fill, text: colors.warning },
    danger: { background: colors.fill, text: colors.danger },
  }[tone];
  return (
    <View style={[styles.pill, { backgroundColor: look.background }]}>
      <Text variant="caption" style={{ color: look.text }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
});
