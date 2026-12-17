import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { Doka, Icon, Silhouette, Text, radius, shadow, space, useTheme } from '@/ui';

import { MapPattern } from './map-pattern';

const size = 136;

type Props = {
  photo?: string | null;
  isBusy: boolean;
  onPress: () => void;
};

export function Photo({ photo, isBusy, onPress }: Props) {
  const { colors } = useTheme();
  return (
    <View style={styles.wrap}>
      <MapPattern />
      <View style={styles.row}>
        <View style={styles.doka}>
          <Doka pose="hello" size={76} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={photo ? 'Change profile photo' : 'Add profile photo'}
          onPress={onPress}
          disabled={isBusy}
          style={({ pressed }) => ({
            opacity: pressed ? 0.85 : 1,
            transform: [{ scale: pressed ? 0.97 : 1 }],
          })}
        >
          <View
            style={[
              styles.ring,
              { backgroundColor: colors.surface, borderColor: colors.surface, boxShadow: shadow.sheet },
            ]}
          >
            {photo ? (
              <Image source={photo} style={styles.circle} contentFit="cover" transition={150} />
            ) : (
              <View style={[styles.circle, styles.center, { backgroundColor: colors.primarySoft }]}>
                <Silhouette size={size * 0.72} />
              </View>
            )}
            {isBusy ? (
              <View style={[styles.circle, styles.center, styles.busy]}>
                <ActivityIndicator color="#FFFFFF" />
              </View>
            ) : null}
          </View>
          <View style={[styles.badge, { backgroundColor: colors.primary, borderColor: colors.surface }]}>
            <Icon name={{ ios: 'camera.fill', android: 'photo_camera' }} size={18} color={colors.onPrimary} />
          </View>
        </Pressable>
      </View>
      <Text variant="callout" tone="primary" style={[styles.label, { backgroundColor: colors.surface }]}>
        {photo ? 'Change photo' : 'Add a photo · optional'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: space.sm,
    paddingTop: space.xxxl,
    paddingBottom: space.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  doka: {
    position: 'absolute',
    left: -64,
    bottom: -6,
  },
  ring: {
    width: size + 8,
    height: size + 8,
    borderRadius: (size + 8) / 2,
    borderWidth: 4,
    overflow: 'hidden',
  },
  circle: {
    width: size,
    height: size,
    borderRadius: size / 2,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  busy: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
  },
  badge: {
    position: 'absolute',
    right: 2,
    bottom: 6,
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '700',
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
});
