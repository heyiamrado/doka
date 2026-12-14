import { Image } from 'expo-image';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import type { Photo } from '@/features/journey';
import { radius, space } from '@/ui';

type Props = {
  photos: Photo[];
  inset?: number;
  onOpen: (id: string) => void;
};

const columns = 3;

export function PhotoGrid({ photos, inset = space.lg * 2, onOpen }: Props) {
  const { width } = useWindowDimensions();
  const size = (width - inset - space.xs * (columns - 1)) / columns;
  return (
    <View style={styles.grid}>
      {photos.map((photo, index) => (
        <Pressable
          key={photo.id}
          accessibilityRole="imagebutton"
          accessibilityLabel={photo.caption ?? `Photo ${index + 1}`}
          onPress={() => onOpen(photo.id)}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <Image
            source={photo.uri}
            style={[styles.photo, { width: size, height: size }]}
            contentFit="cover"
            transition={150}
          />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.xs,
  },
  photo: {
    borderRadius: radius.sm,
  },
});
