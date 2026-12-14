import { Pressable } from 'react-native';

import { Icon, type IconName } from './icon';
import { radius, touch, useTheme } from './theme';

type Props = {
  icon: IconName;
  label: string;
  onPress?: () => void;
  filled?: boolean;
};

export function IconButton({ icon, label, onPress, filled }: Props) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        width: touch,
        height: touch,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: filled ? colors.primary : 'transparent',
        opacity: pressed ? 0.6 : 1,
      })}
    >
      <Icon name={icon} color={filled ? colors.onPrimary : colors.primary} />
    </Pressable>
  );
}
