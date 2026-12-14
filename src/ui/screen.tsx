import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Text } from './text';
import { space, useTheme } from './theme';

type Props = {
  title?: string;
  children: ReactNode;
};

export function Screen({ title, children }: Props) {
  const { colors } = useTheme();
  return (
    <ScrollView
      style={{ backgroundColor: colors.bg }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      contentContainerStyle={styles.content}
    >
      {title ? (
        <SafeAreaView edges={['top']}>
          <Text variant="display" accessibilityRole="header">
            {title}
          </Text>
        </SafeAreaView>
      ) : null}
      <View style={styles.body}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    padding: space.lg,
    paddingBottom: space.xxxl,
    gap: space.lg,
  },
  body: {
    gap: space.lg,
  },
});
