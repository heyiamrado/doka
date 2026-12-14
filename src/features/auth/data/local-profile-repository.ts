import { AppError } from '@/lib/app-error';
import { db, latency } from '@/lib/local-db';

import type { ProfileRepository } from './profile-repository';

const find = (id: string) => {
  const profile = db.getState().profiles[id];
  if (!profile) throw new AppError('not-found', 'Profile not found.');
  return profile;
};

export const localProfiles: ProfileRepository = {
  async get(id) {
    await latency();
    return find(id);
  },

  async update(id, changes) {
    await latency();
    const profile = { ...find(id), ...changes };
    db.setState((state) => ({ profiles: { ...state.profiles, [id]: profile } }));
    return profile;
  },
};
