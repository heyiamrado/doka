import type { Profile } from '../types';

export type ProfileChanges = Partial<Pick<Profile, 'name' | 'homeCurrency'>>;

export type ProfileRepository = {
  get(id: string): Promise<Profile>;
  update(id: string, changes: ProfileChanges): Promise<Profile>;
};
