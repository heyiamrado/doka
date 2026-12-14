import { Pressable, StyleSheet, View } from 'react-native';
import Toast, { type ToastConfigParams } from 'react-native-toast-message';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Doka, type DokaPose } from './doka';
import { Text } from './text';
import { radius, shadow, space, useTheme } from './theme';

type Action = { label: string; onPress: () => void };
type Extra = { action?: Action; isError?: boolean; pose?: DokaPose };

export const toast = (message: string, extra: Extra = {}) =>
  Toast.show({ type: 'doka', text1: message, props: extra, position: 'bottom', visibilityTime: 4000 });

function Message({ text1, props }: ToastConfigParams<Extra>) {
  const { colors } = useTheme();
  const { action, isError, pose } = props;
  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.toast,
        { backgroundColor: isError ? colors.danger : colors.text, boxShadow: shadow.sheet },
      ]}
    >
      {pose ? <Doka pose={pose} size={40} /> : null}
      <Text variant="callout" style={[styles.text, { color: colors.bg }]}>
        {text1}
      </Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => {
            Toast.hide();
            action.onPress();
          }}
        >
          <Text variant="headline" style={{ color: colors.sky }}>
            {action.label}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function Toaster() {
  const insets = useSafeAreaInsets();
  return (
    <Toast config={{ doka: (params) => <Message {...params} /> }} bottomOffset={insets.bottom + space.lg} />
  );
}

const styles = StyleSheet.create({
  toast: {
    marginHorizontal: space.lg,
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingVertical: space.md,
    paddingHorizontal: space.lg,
    borderRadius: radius.md,
    borderCurve: 'continuous',
  },
  text: {
    flex: 1,
  },
});
