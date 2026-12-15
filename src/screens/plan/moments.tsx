import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import type { Photo } from '@/features/journey';
import { pickPhotos, type Picked } from '@/lib/media';
import { Icon, Text, radius, space, useTheme } from '@/ui';

type Props = {
  photos: Photo[];
  size?: number;
  onAdd?: (picked: Picked[]) => void;
  onOpen?: (id: string) => void;
};

export function Moments({ photos, size = 52, onAdd, onOpen }: Props) {
  const { colors } = useTheme();
  const pick = async () => {
    const picked = await pickPhotos();
    if (picked.length > 0) onAdd?.(picked);
  };
  const box = { width: size, height: size };

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {photos.map((photo, index) => (
        <Pressable
          key={photo.id}
          accessibilityRole="imagebutton"
          accessibilityLabel={photo.caption ?? `Moment ${index + 1}`}
          disabled={!onOpen}
          onPress={() => onOpen?.(photo.id)}
        >
          <Image source={photo.uri} style={[styles.thumb, box]} contentFit="cover" transition={150} />
        </Pressable>
      ))}
      {onAdd ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add photos"
          onPress={pick}
          hitSlop={6}
          style={({ pressed }) => [
            styles.add,
            photos.length === 0 ? styles.wide : [box, { backgroundColor: colors.fill }],
            { opacity: pressed ? 0.6 : 1 },
          ]}
        >
          {photos.length === 0 ? (
            <Text variant="callout" tone="primary" style={styles.label}>
              Add photos
            </Text>
          ) : (
            <Icon name={{ ios: 'plus', android: 'add' }} size={18} color={colors.textMuted} />
          )}
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: {
    gap: space.sm,
  },
  thumb: {
    borderRadius: radius.sm,
  },
  add: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
  },
  wide: {
    height: 32,
  },
  label: {
    fontWeight: '600',
  },
});
