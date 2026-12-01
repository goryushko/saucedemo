import { expect } from '@playwright/test';
import type { APIResponse } from '@playwright/test';
import type { AuthTokenResponse } from '../../api/types';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isAuthTokenResponse(value: unknown): value is AuthTokenResponse {
  return isRecord(value) && typeof value.token === 'string';
}

export function expectMediaType(response: APIResponse, mediaType: string): void {
  expect(response.headers()['content-type']?.split(';', 1)[0].trim().toLowerCase()).toBe(
    mediaType,
  );
}

export async function expectPlainTextResponse(
  response: APIResponse,
  status: number,
  body: string,
): Promise<void> {
  expect(response.status()).toBe(status);
  expectMediaType(response, 'text/plain');
  expect(await response.text()).toBe(body);
}

export async function readAuthToken(response: APIResponse): Promise<string> {
  expect(response.status()).toBe(200);
  expectMediaType(response, 'application/json');

  const body: unknown = await response.json();
  if (!isAuthTokenResponse(body)) {
    throw new Error('Authentication response did not contain a string token.');
  }

  expect(body.token.trim().length).toBeGreaterThan(0);
  return body.token;
}

export function extractBookingId(body: unknown): number {
  if (!isRecord(body)) {
    throw new Error(
      'Booking creation may have succeeded, but no usable booking ID was returned. The booking cannot be safely identified for cleanup.',
    );
  }

  const bookingId = body.bookingid;
  if (
    typeof bookingId !== 'number' ||
    !Number.isSafeInteger(bookingId) ||
    bookingId <= 0
  ) {
    throw new Error(
      'Booking creation may have succeeded, but no usable booking ID was returned. The booking cannot be safely identified for cleanup.',
    );
  }

  return bookingId;
}
