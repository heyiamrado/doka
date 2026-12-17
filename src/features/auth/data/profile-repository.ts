import type { Profile } from '../types';

export type ProfileChanges = Partial<Pick<Profile, 'name' | 'homeCurrency'>> & { username?: string };

export type Availability = { available: boolean; reason?: string };

export type ProfileRepository = {
  get(id: string): Promise<Profile>;
  update(id: string, changes: ProfileChanges): Promise<Profile>;
  checkUsername(username: string): Promise<Availability>;
  setAvatar(id: string, uri: string): Promise<Profile>;
  removeAvatar(id: string): Promise<Profile>;
};
