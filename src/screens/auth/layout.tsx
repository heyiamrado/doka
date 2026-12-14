import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Doka, Icon, IconButton, Text, radius, shadow, space, useTheme, type DokaPose } from '@/ui';

type Props = {
  title: string;
  subtitle: string;
  pose: DokaPose;
  children: ReactNode;
  footer: ReactNode;
};

export function AuthScreen({ title, subtitle, pose, children, footer }: Props) {
  const { colors } = useTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.primarySoft }]}>
      <SafeAreaView edges={['top']} style={styles.top}>
        <IconButton
          icon={{ ios: 'chevron.left', android: 'arrow_back' }}
          label="Back"
          onPress={() => router.back()}
        />
      </SafeAreaView>
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        <View style={styles.doka}>
          <Doka pose={pose} size={140} />
        </View>
        <View style={[styles.card, { backgroundColor: colors.surface, boxShadow: shadow.sheet }]}>
          <View style={styles.heading}>
            <Text variant="title" accessibilityRole="header">
              {title}
            </Text>
            <Text variant="callout" tone="muted">
              {subtitle}
            </Text>
          </View>
          <View style={styles.form}>{children}</View>
          <SafeAreaView edges={['bottom']} style={styles.footer}>
            {footer}
          </SafeAreaView>
        </View>
      </ScrollView>
    </View>
  );
}

export function AuthError({ message }: { message?: string }) {
  const { colors } = useTheme();
  if (!message) return null;
  return (
    <Animated.View
      entering={FadeIn.duration(200)}
      accessibilityRole="alert"
      style={[styles.error, { backgroundColor: colors.fill, borderColor: colors.danger }]}
    >
      <Icon name={{ ios: 'exclamationmark.circle.fill', android: 'error' }} size={20} color={colors.danger} />
      <Text variant="callout" style={styles.errorText}>
        {message}
      </Text>
    </Animated.View>
  );
}

type SwitchProps = { question: string; action: string; onPress: () => void };

export function AuthSwitch({ question, action, onPress }: SwitchProps) {
  return (
    <View style={styles.switch}>
      <Text variant="callout" tone="muted">
        {question}
      </Text>
      <Pressable accessibilityRole="link" hitSlop={10} onPress={onPress}>
        <Text variant="callout" tone="primary" style={styles.action}>
          {action}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  top: {
    paddingHorizontal: space.sm,
  },
  scroll: {
    flexGrow: 1,
  },
  doka: {
    alignItems: 'center',
    marginBottom: -14,
  },
  card: {
    flexGrow: 1,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderCurve: 'continuous',
    paddingHorizontal: space.xl,
    paddingTop: space.xxl,
    gap: space.xl,
  },
  heading: {
    gap: space.xs,
  },
  form: {
    gap: space.lg,
  },
  footer: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    paddingBottom: space.lg,
  },
  error: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    padding: space.md,
    borderRadius: radius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
  },
  errorText: {
    flex: 1,
  },
  action: {
    fontWeight: '600',
  },
  switch: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: space.xs,
  },
});
