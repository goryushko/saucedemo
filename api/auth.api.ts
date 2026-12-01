import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { AuthCredentials } from './types';

export class AuthApi {
  constructor(private readonly request: APIRequestContext) {}

  createToken(credentials: AuthCredentials): Promise<APIResponse> {
    return this.request.post('/auth', {
      data: credentials,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
    });
  }
}
