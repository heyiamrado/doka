import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Text } from './text';
import { radius, space, touch, type, useTheme } from './theme';

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export function TextField({ label, error, onFocus, onBlur, style, ...props }: Props) {
  const { colors } = useTheme();
  const [isFocused, setFocused] = useState(false);
  const border = error ? colors.danger : isFocused ? colors.primary : colors.fill;
  return (
    <View style={styles.field}>
      <Text variant="callout" tone="muted">
        {label}
      </Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        selectionColor={colors.primary}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          type.body,
          { color: colors.text, backgroundColor: colors.fill, borderColor: border },
          style,
        ]}
        {...props}
      />
      {error ? (
        <Text variant="caption" tone="danger">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: space.xs,
  },
  input: {
    minHeight: touch + 8,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 2,
  },
});
