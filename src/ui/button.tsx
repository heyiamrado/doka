import * as Haptics from 'expo-haptics';
import { ActivityIndicator, Pressable, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from './icon';
import { Text, type TextTone } from './text';
import { gold, radius, space, touch, useTheme, type Colors } from './theme';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'gold';
type Size = 'sm' | 'md' | 'lg';

const look: Record<Variant, { background: keyof Colors | null; tone: TextTone }> = {
  primary: { background: 'primary', tone: 'onPrimary' },
  secondary: { background: 'primarySoft', tone: 'primary' },
  ghost: { background: null, tone: 'primary' },
  danger: { background: null, tone: 'danger' },
  gold: { background: null, tone: 'default' },
};

const height: Record<Size, number> = { sm: 36, md: touch + 8, lg: touch + 16 };

type Props = {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  icon?: IconName;
};

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading,
  disabled,
  style,
  icon,
}: Props) {
  const { colors } = useTheme();
  const { background, tone } = look[variant];
  const isInactive = disabled || loading;
  const ink =
    variant === 'gold'
      ? gold.ink
      : background === 'primary'
        ? colors.onPrimary
        : colors[tone === 'danger' ? 'danger' : 'primary'];

  const press = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress?.();
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!isInactive, busy: !!loading }}
      disabled={isInactive}
      onPress={press}
      hitSlop={size === 'sm' ? 4 : 0}
      style={({ pressed }) => [
        {
          minHeight: height[size],
          paddingHorizontal: size === 'sm' ? space.md : space.xl,
          borderRadius: radius.pill,
          flexDirection: 'row',
          gap: space.xs,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: background ? colors[background] : 'transparent',
          backgroundImage: variant === 'gold' ? gold.foil : undefined,
          opacity: disabled ? 0.45 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={ink} />
      ) : (
        <>
          {icon ? <Icon name={icon} size={size === 'sm' ? 16 : 20} color={ink} /> : null}
          <Text
            variant={size === 'sm' ? 'callout' : 'headline'}
            tone={tone}
            style={variant === 'gold' ? { color: gold.ink, fontWeight: '800' } : undefined}
          >
            {title}
          </Text>
        </>
      )}
    </Pressable>
  );
}
