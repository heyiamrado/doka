import { expo } from '@better-auth/expo';
import { hash, verify } from '@node-rs/argon2';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';

import { db } from './db/client.js';
import * as schema from './db/schema.js';
import { env } from './env.js';

export const auth = betterAuth({
  secret: env.AUTH_SECRET,
  baseURL: env.AUTH_URL,
  basePath: '/api/auth',
  trustedOrigins: [...env.CORS_ORIGINS, 'tripwithdoka://'],
  database: drizzleAdapter(db, { provider: 'pg', schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    password: {
      hash: (password) => hash(password),
      verify: ({ hash: stored, password }) => verify(stored, password),
    },
  },
  user: {
    additionalFields: {
      homeCurrency: { type: 'string', required: false, defaultValue: 'USD', input: false },
    },
  },
  rateLimit: {
    enabled: env.NODE_ENV === 'production',
    window: 60,
    max: 60,
  },
  advanced: {
    database: { generateId: 'uuid' },
  },
  plugins: [expo()],
});
