import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from './text';
import { space, useTheme } from './theme';

type Props = {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
};

export function Screen({ title, action, children }: Props) {
  const { colors } = useTheme();
  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.bg }]}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={styles.content}
    >
      {title ? (
        <SafeAreaView edges={['top']} style={styles.header}>
          <Text variant="display" accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          {action}
        </SafeAreaView>
      ) : null}
      <View style={styles.body}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    padding: space.lg,
    paddingBottom: space.xxxl,
    gap: space.lg,
  },
  body: {
    gap: space.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  title: {
    flex: 1,
  },
});
