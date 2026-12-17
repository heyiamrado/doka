import { Alert, Pressable, StyleSheet } from 'react-native';

import { Icon, Text, radius, space, useTheme } from '@/ui';

const explain = () =>
  Alert.alert(
    'Rewards are coming soon',
    'Soon you can exchange your points for rewards. Keep checking in to save up: every point you earn now will count.',
  );

export function RewardsInfo() {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Rewards, coming soon. What can I do with points?"
      hitSlop={8}
      onPress={explain}
      style={({ pressed }) => [
        styles.pill,
        { backgroundColor: colors.primarySoft, opacity: pressed ? 0.6 : 1 },
      ]}
    >
      <Icon name={{ ios: 'info.circle', android: 'info' }} size={14} color={colors.primary} />
      <Text variant="caption" tone="primary" style={styles.text}>
        Rewards · Coming soon
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  text: {
    fontWeight: '600',
  },
});
