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
          accessibilityLabel="Share a moment"
          onPress={pick}
          style={({ pressed }) => [
            styles.add,
            photos.length === 0 ? styles.wide : box,
            { borderColor: colors.sky, backgroundColor: colors.primarySoft, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Icon name={{ ios: 'camera.fill', android: 'photo_camera' }} size={18} color={colors.primary} />
          {photos.length === 0 ? (
            <Text variant="callout" tone="primary">
              Share the moment
            </Text>
          ) : null}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.xs,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: radius.sm,
  },
  wide: {
    height: 40,
    paddingHorizontal: space.md,
  },
});
