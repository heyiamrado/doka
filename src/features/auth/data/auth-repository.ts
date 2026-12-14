import type { Session } from '../types';

export type SignUpInput = {
  name: string;
  email: string;
  password: string;
};

export type AuthRepository = {
  getSession(): Promise<Session | null>;
  signIn(email: string, password: string): Promise<Session>;
  signUp(input: SignUpInput): Promise<Session>;
  signOut(): Promise<void>;
};
