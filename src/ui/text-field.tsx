import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Icon, type IconName } from './icon';
import { Text } from './text';
import { radius, space, touch, type, useTheme } from './theme';

type Props = TextInputProps & {
  label: string;
  icon?: IconName;
  error?: string;
  hint?: string;
  clearable?: boolean;
};

export function TextField({
  label,
  icon,
  error,
  hint,
  clearable,
  secureTextEntry,
  onFocus,
  onBlur,
  style,
  ...props
}: Props) {
  const { colors } = useTheme();
  const [isFocused, setFocused] = useState(false);
  const [isHidden, setHidden] = useState(true);
  const accent = error ? colors.danger : isFocused ? colors.primary : colors.textMuted;
  const border = error ? colors.danger : isFocused ? colors.primary : colors.fill;

  return (
    <View style={styles.field}>
      <Text variant="callout" tone="muted">
        {label}
      </Text>
      <View
        style={[
          styles.box,
          { backgroundColor: isFocused ? colors.surface : colors.fill, borderColor: border },
        ]}
      >
        {icon ? <Icon name={icon} size={20} color={accent} /> : null}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor={colors.textMuted}
          selectionColor={colors.primary}
          secureTextEntry={secureTextEntry && isHidden}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, type.body, { color: colors.text }, style]}
          {...props}
        />
        {clearable && props.value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label}`}
            hitSlop={10}
            onPress={() => props.onChangeText?.('')}
          >
            <Icon name={{ ios: 'xmark.circle.fill', android: 'cancel' }} size={20} color={colors.textMuted} />
          </Pressable>
        ) : null}
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isHidden ? 'Show password' : 'Hide password'}
            hitSlop={10}
            onPress={() => setHidden((hidden) => !hidden)}
          >
            <Icon
              name={
                isHidden
                  ? { ios: 'eye', android: 'visibility' }
                  : { ios: 'eye.slash', android: 'visibility_off' }
              }
              size={20}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      {error || hint ? (
        <Text variant="caption" tone={error ? 'danger' : 'muted'}>
          {error ?? hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: space.xs,
  },
  box: {
    minHeight: touch + 10,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  input: {
    flex: 1,
    alignSelf: 'stretch',
  },
});
