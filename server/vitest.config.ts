import { defineConfig } from 'vitest/config';

process.loadEnvFile('.env');

export default defineConfig({
  test: {
    globalSetup: './test/setup.ts',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: process.env.TEST_DATABASE_URL ?? '',
      CORS_ORIGINS: 'http://localhost:8081',
      GOOGLE_PLACES_KEY: 'test-key',
      TOMTOM_KEY: 'tomtom-test-key',
      PLACES_PROVIDER: 'google',
      PLACES_SEARCH_DAILY: '5',
      S3_BUCKET: process.env.S3_TEST_BUCKET ?? 'doka-test',
    },
    hookTimeout: 30_000,
  },
});
