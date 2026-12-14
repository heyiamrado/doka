import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Icon, Text, radius, space, useTheme } from '@/ui';

const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 };

type Props = {
  uri?: string;
  onChange: (uri?: string) => void;
};

export function Receipt({ uri, onChange }: Props) {
  const { colors } = useTheme();
  const take = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) return;
    const result = await ImagePicker.launchCameraAsync(options);
    if (!result.canceled) onChange(result.assets[0]?.uri);
  };
  const choose = async () => {
    const result = await ImagePicker.launchImageLibraryAsync(options);
    if (!result.canceled) onChange(result.assets[0]?.uri);
  };

  if (uri) {
    return (
      <View style={styles.row}>
        <Image source={uri} style={styles.thumb} contentFit="cover" accessibilityLabel="Receipt photo" />
        <Text variant="callout" tone="muted" style={styles.grow}>
          Receipt attached
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Remove receipt"
          hitSlop={10}
          onPress={() => onChange(undefined)}
        >
          <Icon name={{ ios: 'xmark.circle.fill', android: 'cancel' }} size={24} color={colors.textMuted} />
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.row}>
      <Button title="Take photo" variant="secondary" size="sm" style={styles.grow} onPress={take} />
      <Button title="Choose photo" variant="secondary" size="sm" style={styles.grow} onPress={choose} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
  },
  grow: {
    flex: 1,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.sm,
  },
});
