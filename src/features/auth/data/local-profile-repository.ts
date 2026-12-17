import { AppError } from '@/lib/app-error';
import { db } from '@/lib/local-db';

import { usernameSchema } from '../schema';
import type { Profile } from '../types';
import type { ProfileRepository } from './profile-repository';

const find = (id: string) => {
  const profile = db.getState().profiles[id];
  if (!profile) throw new AppError('not-found', 'Profile not found.');
  return profile;
};

const owner = (username: string) =>
  Object.values(db.getState().profiles).find((profile) => profile.username === username);

const save = (profile: Profile) => {
  db.setState((state) => ({ profiles: { ...state.profiles, [profile.id]: profile } }));
  return profile;
};

export const localProfiles: ProfileRepository = {
  async get(id) {
    return find(id);
  },

  async update(id, changes) {
    if (changes.username !== undefined) {
      const username = usernameSchema.parse(changes.username);
      const taken = owner(username);
      if (taken && taken.id !== id) throw new AppError('conflict', 'This username is taken.');
      return save({ ...find(id), ...changes, username });
    }
    return save({ ...find(id), ...changes });
  },

  async checkUsername(username) {
    const parsed = usernameSchema.safeParse(username);
    if (!parsed.success) return { available: false, reason: parsed.error.issues[0]?.message };
    return owner(parsed.data) ? { available: false, reason: 'This username is taken.' } : { available: true };
  },

  async setAvatar(id, uri) {
    return save({ ...find(id), avatarUrl: uri });
  },

  async removeAvatar(id) {
    return save({ ...find(id), avatarUrl: null });
  },
};
