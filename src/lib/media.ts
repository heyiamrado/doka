import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export type Picked = { uri: string; width: number; height: number };

const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.7 };

const toPicked = (result: ImagePicker.ImagePickerResult): Picked[] =>
  result.canceled ? [] : result.assets.map(({ uri, width, height }) => ({ uri, width, height }));

export const pickPhotos = async () =>
  toPicked(
    await ImagePicker.launchImageLibraryAsync({
      ...options,
      allowsMultipleSelection: true,
      selectionLimit: 10,
    }),
  );

export async function takePhoto() {
  if (Platform.OS === 'web') return pickPhotos();
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) return [];
  return toPicked(await ImagePicker.launchCameraAsync(options));
}

export async function pickAvatar() {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });
  return result.canceled ? undefined : result.assets[0]?.uri;
}
