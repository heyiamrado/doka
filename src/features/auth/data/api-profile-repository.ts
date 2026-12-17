import { request } from '@/lib/api/client';
import { db } from '@/lib/local-db';

import type { Profile } from '../types';
import type { ProfileRepository } from './profile-repository';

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
};
