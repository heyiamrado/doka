import { parseEnv } from './env';

describe('parseEnv', () => {
  it('returns typed values when variables are set', () => {
    expect(parseEnv({ EXPO_PUBLIC_API_URL: 'http://localhost:3000' })).toEqual({
      apiUrl: 'http://localhost:3000',
    });
  });

  it('throws a helpful error when variables are missing', () => {
    expect(() => parseEnv({})).toThrow('.env.example');
  });
});
