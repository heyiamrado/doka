import { defineConfig } from 'vitest/config';

process.loadEnvFile('.env');

export default defineConfig({
  test: {
    globalSetup: './test/setup.ts',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? '',
      CORS_ORIGINS: 'http://localhost:8081',
    },
    hookTimeout: 30_000,
  },
});
