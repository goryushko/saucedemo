import { expect, test } from '@playwright/test';
import { AuthApi } from '../../api/auth.api';
import { invalidRestfulBookerCredentials } from '../../test-data/booking.data';
import { expectMediaType } from './api-assertions';

test('API02 - Authentication with invalid credentials', async ({ request }) => {
  const response = await new AuthApi(request).createToken(invalidRestfulBookerCredentials);

  expect(response.status()).toBe(200);
  expectMediaType(response, 'application/json');

  const body: unknown = await response.json();
  expect(body).toEqual({ reason: 'Bad credentials' });
  expect(body).not.toHaveProperty('token');
});
