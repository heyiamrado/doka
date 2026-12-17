import { apiAuth } from './api-auth-repository';

const mockSignIn = jest.fn();
const mockSignUp = jest.fn();

jest.mock('@/lib/api/client', () => ({
  authClient: () => ({ signIn: { email: mockSignIn }, signUp: { email: mockSignUp } }),
}));

const failed = (status: number, message = 'server text') => ({ data: null, error: { status, message } });

describe('apiAuth', () => {
  it('returns the user id as the session', async () => {
    mockSignIn.mockResolvedValue({ data: { user: { id: 'user-1' } }, error: null });
    await expect(apiAuth.signIn(' jane@example.com ', 'correct horse')).resolves.toEqual({
      userId: 'user-1',
    });
    expect(mockSignIn).toHaveBeenCalledWith({ email: 'jane@example.com', password: 'correct horse' });
  });

  it('says wrong email or password on 401', async () => {
    mockSignIn.mockResolvedValue(failed(401));
    await expect(apiAuth.signIn('a@b.co', 'nope')).rejects.toMatchObject({
      code: 'auth',
      message: 'Wrong email or password.',
    });
  });

  it('reports a taken email as a conflict', async () => {
    mockSignUp.mockResolvedValue(failed(422));
    await expect(
      apiAuth.signUp({ name: 'J', email: 'a@b.co', password: 'longenough' }),
    ).rejects.toMatchObject({
      code: 'conflict',
    });
  });

  it('explains the rate limit', async () => {
    mockSignIn.mockResolvedValue(failed(429));
    await expect(apiAuth.signIn('a@b.co', 'nope')).rejects.toMatchObject({
      message: 'Too many attempts. Try again in 15 minutes.',
    });
  });

  it('reports a network failure when the server is unreachable', async () => {
    mockSignIn.mockRejectedValue(new TypeError('Network request failed'));
    await expect(apiAuth.signIn('a@b.co', 'nope')).rejects.toMatchObject({ code: 'network' });
  });
});
