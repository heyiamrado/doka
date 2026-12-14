import { StyleSheet, View } from 'react-native';

import type { BudgetState } from '@/features/money';
import { Icon, Text, space, useTheme, type IconName, type TextTone } from '@/ui';

export const stateLook: Record<BudgetState, { label: string; icon: IconName; tone: TextTone }> = {
  ok: { label: 'On track', icon: { ios: 'checkmark.circle.fill', android: 'check_circle' }, tone: 'success' },
  warning: {
    label: 'Close to the limit',
    icon: { ios: 'exclamationmark.triangle.fill', android: 'warning' },
    tone: 'warning',
  },
  over: { label: 'Over budget', icon: { ios: 'xmark.octagon.fill', android: 'error' }, tone: 'danger' },
  none: { label: 'No limit set', icon: { ios: 'minus.circle', android: 'do_not_disturb_on' }, tone: 'muted' },
};

export function useStateColor(state: BudgetState) {
  const { colors } = useTheme();
  return { ok: colors.primary, warning: colors.warning, over: colors.danger, none: colors.textMuted }[state];
}

export function StateBadge({ state, detail }: { state: BudgetState; detail?: string }) {
  const { colors } = useTheme();
  const look = stateLook[state];
  const color = { ok: colors.success, warning: colors.warning, over: colors.danger, none: colors.textMuted }[
    state
  ];
  return (
    <View style={styles.badge}>
      <Icon name={look.icon} size={18} color={color} />
      <Text variant="headline" tone={look.tone}>
        {look.label}
      </Text>
      {detail ? (
        <Text variant="callout" tone="muted">
          · {detail}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
});
