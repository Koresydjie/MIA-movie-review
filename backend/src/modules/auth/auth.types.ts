export type AuthenticatedUser = {
  id: string;
  email: string;
  fullName: string;
};

export type LoginCredentials = {
  email: string;
  password: string;
};

export type LoginResult = {
  token: string;
  user: AuthenticatedUser;
};
