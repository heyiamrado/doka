import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Pressable, ScrollView, StyleSheet } from 'react-native';

import { Icon, Text, radius, space, useTheme } from '@/ui';

type Props = {
  uris: string[];
  size?: number;
  onAdd?: (uris: string[]) => void;
  onOpen?: (uri: string) => void;
};

export function Moments({ uris, size = 52, onAdd, onOpen }: Props) {
  const { colors } = useTheme();
  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 6,
      quality: 0.7,
    });
    if (!result.canceled) onAdd?.(result.assets.map((asset) => asset.uri));
  };
  const box = { width: size, height: size };

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {uris.map((uri, index) => (
        <Pressable
          key={uri}
          accessibilityRole="imagebutton"
          accessibilityLabel={`Moment ${index + 1}`}
          disabled={!onOpen}
          onPress={() => onOpen?.(uri)}
        >
          <Image source={uri} style={[styles.thumb, box]} contentFit="cover" transition={150} />
        </Pressable>
      ))}
      {onAdd ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Share a moment"
          onPress={pick}
          style={({ pressed }) => [
            styles.add,
            uris.length === 0 ? styles.wide : box,
            { borderColor: colors.sky, backgroundColor: colors.primarySoft, opacity: pressed ? 0.7 : 1 },
          ]}
        >
          <Icon name={{ ios: 'camera.fill', android: 'photo_camera' }} size={18} color={colors.primary} />
          {uris.length === 0 ? (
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
