import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import { AppError } from '@/lib/app-error';

export async function fileOf(uri: string): Promise<Blob> {
  if (Platform.OS === 'web') return (await fetch(uri)).blob();
  const file = new File(uri);
  if (!file.exists) throw new AppError('validation', 'The photo is no longer on this phone.');
  return file;
}

export async function formWith(field: string, uri: string) {
  const body = new FormData();
  body.append(field, await fileOf(uri), `${field}.jpg`);
  return body;
}
