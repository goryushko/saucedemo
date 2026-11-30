export interface UserCredentials {
  readonly username: string;
  readonly password: string;
}

export const standardUser: UserCredentials = {
  username: 'standard_user',
  password: 'secret_sauce',
};

export const invalidPasswordUser: UserCredentials = {
  username: standardUser.username,
  password: 'wrong_password',
};

export const emptyCredentials: UserCredentials = {
  username: '',
  password: '',
};
