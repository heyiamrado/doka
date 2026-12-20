import { request } from '@/lib/api/client';
import { formWith } from '@/lib/api/upload';
import { db } from '@/lib/local-db';

import type { Profile } from '../types';
import type { Availability, ProfileRepository } from './profile-repository';

const remember = (profile: Profile) => {
  db.setState((state) => ({ profiles: { ...state.profiles, [profile.id]: profile } }));
  return profile;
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
    return remember(
      await request<Profile>('/api/v1/me/avatar', { method: 'POST', body: await formWith('avatar', uri) }),
    );
  },

  async removeAvatar() {
    return remember(await request<Profile>('/api/v1/me/avatar', { method: 'DELETE' }));
  },
};
