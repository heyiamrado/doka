import { StyleSheet, View } from 'react-native';

import { Icon, type IconName } from './icon';
import { useTheme } from './theme';

type Props = {
  icon: IconName;
  color: string;
  size?: number;
  isLocked?: boolean;
};

export function Medal({ icon, color, size = 64, isLocked }: Props) {
  const { colors } = useTheme();
  const tint = isLocked ? colors.textMuted : color;
  return (
    <View
      style={[
        styles.medal,
        {
          width: size,
          height: size,
          borderColor: isLocked ? colors.border : colors.sun,
          backgroundColor: isLocked ? colors.fill : undefined,
          backgroundImage: isLocked
            ? undefined
            : `radial-gradient(circle at 35% 30%, #FFFFFF 0%, ${color}55 45%, ${color} 100%)`,
          opacity: isLocked ? 0.7 : 1,
        },
      ]}
    >
      <Icon name={icon} size={size * 0.45} color={isLocked ? tint : '#FFFFFF'} />
    </View>
  );
}

const styles = StyleSheet.create({
  medal: {
    borderRadius: 999,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
