import { parseEnv } from './env';

describe('parseEnv', () => {
  it('returns typed values when variables are set', () => {
    expect(
      parseEnv({ EXPO_PUBLIC_SUPABASE_URL: 'http://localhost:54321', EXPO_PUBLIC_SUPABASE_ANON_KEY: 'anon' }),
    ).toEqual({ supabaseUrl: 'http://localhost:54321', supabaseAnonKey: 'anon' });
  });

  it('throws a helpful error when variables are missing', () => {
    expect(() => parseEnv({})).toThrow('.env.example');
  });
});
