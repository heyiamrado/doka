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
