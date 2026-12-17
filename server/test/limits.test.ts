import { describe, expect, it } from 'vitest';

import { api, client } from './helpers.js';

describe('sign-in rate limit', () => {
  it('blocks the 11th attempt in 15 minutes', async () => {
    const attempt = () =>
      api()
        .post('/api/auth/sign-in/email')
        .set(client('10.0.0.7'))
        .send({ email: 'nobody@example.com', password: 'not the password' });
    for (let count = 0; count < 10; count += 1) {
      expect((await attempt()).status).toBe(401);
    }
    const blocked = await attempt();
    expect(blocked.status).toBe(429);
    expect(blocked.body.code).toBe('rate_limited');
  });
});
