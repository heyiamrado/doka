import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import { request } from '@/lib/api/client';
import { db } from '@/lib/local-db';

import type { Profile } from '../types';
import type { Availability, ProfileRepository } from './profile-repository';

const remember = (profile: Profile) => {
  db.setState((state) => ({ profiles: { ...state.profiles, [profile.id]: profile } }));
  return profile;
};

const file = async (uri: string): Promise<Blob> =>
  Platform.OS === 'web' ? (await fetch(uri)).blob() : new File(uri);

const photo = async (uri: string) => {
  const body = new FormData();
  body.append('avatar', await file(uri), 'avatar.jpg');
  return body;
};

export const apiProfiles: ProfileRepository = {
  async get() {
    return remember(await request<Profile>('/api/v1/me'));
  },

  async update(_id, changes) {
    return remember(await request<Profile>('/api/v1/me', { method: 'PATCH', body: JSON.stringify(changes) }));
  },

  checkUsername(username) {
    return request<Availability>(`/api/v1/usernames/${encodeURIComponent(username.trim().toLowerCase())}`);
  },

  async setAvatar(_id, uri) {
    return remember(await request<Profile>('/api/v1/me/avatar', { method: 'POST', body: await photo(uri) }));
  },

  async removeAvatar() {
    return remember(await request<Profile>('/api/v1/me/avatar', { method: 'DELETE' }));
  },
};
