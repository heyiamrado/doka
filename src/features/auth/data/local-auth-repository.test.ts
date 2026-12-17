import { demoUserId, resetToSeed } from '@/lib/local-db';

import { localAuth } from './local-auth-repository';
import { localProfiles } from './local-profile-repository';

beforeEach(async () => {
  resetToSeed();
  await localAuth.signOut();
});

describe('localAuth', () => {
  it('signs any email in as the demo user and keeps the session', async () => {
    const session = await localAuth.signIn('someone@example.com', 'secret12');
    expect(session.userId).toBe(demoUserId);
    expect(await localAuth.getSession()).toEqual(session);
  });

  it('rejects short passwords', async () => {
    await expect(localAuth.signIn('a@b.co', '123')).rejects.toMatchObject({ code: 'auth' });
  });

  it('signs up a new profile and signs back in as it', async () => {
    const session = await localAuth.signUp({ name: 'Sam', email: 'sam@example.com', password: 'secret12' });
    expect((await localProfiles.get(session.userId)).name).toBe('Sam');
    await localAuth.signOut();
    expect(await localAuth.getSession()).toBeNull();
    expect((await localAuth.signIn('SAM@example.com', 'secret12')).userId).toBe(session.userId);
  });

  it('refuses a taken email', async () => {
    await expect(
      localAuth.signUp({ name: 'J', email: 'jane@example.com', password: 'secret12' }),
    ).rejects.toMatchObject({
      code: 'conflict',
    });
  });

  it('drops a session whose profile was reset away', async () => {
    await localAuth.signUp({ name: 'Sam', email: 'sam@example.com', password: 'secret12' });
    resetToSeed();
    expect(await localAuth.getSession()).toBeNull();
  });
});

describe('localProfiles', () => {
  it('saves changes until reset', async () => {
    await localProfiles.update(demoUserId, { homeCurrency: 'JPY' });
    expect((await localProfiles.get(demoUserId)).homeCurrency).toBe('JPY');
    resetToSeed();
    expect((await localProfiles.get(demoUserId)).homeCurrency).toBe('USD');
  });
});

describe('localProfiles usernames and photos', () => {
  it('saves a username in lower case and refuses one that is taken', async () => {
    const { userId } = await localAuth.signUp({
      name: 'Sam',
      email: 'sam@example.com',
      password: 'secret12',
    });
    expect((await localProfiles.update(userId, { username: 'Sam.Trips' })).username).toBe('sam.trips');
    await expect(localProfiles.update(userId, { username: 'jane.traveler' })).rejects.toMatchObject({
      code: 'conflict',
    });
  });

  it('checks availability and rules', async () => {
    expect(await localProfiles.checkUsername('jane.traveler')).toEqual({
      available: false,
      reason: 'This username is taken.',
    });
    expect((await localProfiles.checkUsername('ab')).available).toBe(false);
    expect((await localProfiles.checkUsername('admin')).reason).toBe('This username is reserved.');
    expect(await localProfiles.checkUsername('new.person')).toEqual({ available: true });
  });

  it('sets and removes a photo', async () => {
    expect((await localProfiles.setAvatar(demoUserId, 'file:///me.jpg')).avatarUrl).toBe('file:///me.jpg');
    expect((await localProfiles.removeAvatar(demoUserId)).avatarUrl).toBeNull();
  });
});
