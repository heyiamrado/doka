export type Session = {
  userId: string;
};

export type Profile = {
  id: string;
  name: string;
  email: string;
  homeCurrency: string;
  username?: string | null;
  avatarUrl?: string | null;
};
