import { expect } from '@playwright/test';
import type { APIRequestContext, APIResponse, TestInfo } from '@playwright/test';
import { AuthApi } from '../../api/auth.api';
import { BookingApi } from '../../api/booking.api';
import { RESTFUL_BOOKER_BASE_URL } from '../../api/constants';
import { restfulBookerCredentials } from '../../test-data/booking.data';
import {
  expectMediaType,
  expectPlainTextResponse,
  isRecord,
  readAuthToken,
} from './api-assertions';

type PlaywrightApi = typeof import('playwright-core');

export type OwnedBooking = {
  readonly bookingId: number;
  readonly firstname: string;
};

export type RegisterOwnedBooking = (bookingId: number, firstname: string) => void;
export type MarkBookingDeleted = (bookingId: number) => void;

type BookingTestBody = (
  registerOwnedBooking: RegisterOwnedBooking,
  markBookingDeleted: MarkBookingDeleted,
) => Promise<void>;

function reportFailure(testInfo: TestInfo, type: string, context: string, error: unknown): void {
  const detail = error instanceof Error ? error.message : String(error);
  const description = `${context}: ${detail}`;
  testInfo.annotations.push({ type, description });
  console.error(description);
}

export async function withIsolatedApiRequestContext(
  playwright: PlaywrightApi,
  testInfo: TestInfo,
  run: (requestContext: APIRequestContext) => Promise<void>,
): Promise<void> {
  const requestContext = await playwright.request.newContext({
    baseURL: RESTFUL_BOOKER_BASE_URL,
  });
  let runFailed = false;
  let runFailure: unknown;

  try {
    await run(requestContext);
  } catch (error) {
    runFailed = true;
    runFailure = error;
  }

  try {
    await requestContext.dispose();
  } catch (error) {
    reportFailure(
      testInfo,
      'request-context-disposal-failure',
      'Request context disposal failed',
      error,
    );
    if (!runFailed) {
      throw error;
    }
  }

  if (runFailed) {
    throw runFailure;
  }
}

async function expectOwnedBookingState(
  bookingApi: BookingApi,
  ownedBooking: OwnedBooking,
): Promise<boolean> {
  const response = await bookingApi.getBooking(ownedBooking.bookingId);
  if (response.status() === 404) {
    await expectPlainTextResponse(response, 404, 'Not Found');
    return false;
  }

  expect(response.status()).toBe(200);
  expectMediaType(response, 'application/json');

  const body: unknown = await response.json();
  if (!isRecord(body) || body.firstname !== ownedBooking.firstname) {
    throw new Error(
      `Booking ID ${ownedBooking.bookingId} cannot be confirmed as owned by this test; it will not be deleted.`,
    );
  }

  return true;
}

async function deleteOwnedBooking(
  bookingApi: BookingApi,
  ownedBooking: OwnedBooking,
  token: string,
): Promise<void> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    let response: APIResponse;
    try {
      response = await bookingApi.deleteBooking(ownedBooking.bookingId, token);
    } catch (error) {
      if (!(await expectOwnedBookingState(bookingApi, ownedBooking))) {
        return;
      }
      if (attempt === 1) {
        throw error;
      }
      continue;
    }

    if (response.status() !== 201) {
      if (!(await expectOwnedBookingState(bookingApi, ownedBooking))) {
        return;
      }
      throw new Error(
        `Cleanup DELETE for booking ${ownedBooking.bookingId} returned HTTP ${response.status()}.`,
      );
    }

    expectMediaType(response, 'text/plain');
    expect(await response.text()).toBe('Created');

    if (!(await expectOwnedBookingState(bookingApi, ownedBooking))) {
      return;
    }
    if (attempt === 1) {
      throw new Error(
        `Booking ${ownedBooking.bookingId} still exists after two authorized cleanup attempts.`,
      );
    }
  }
}

async function cleanupOwnedBooking(
  playwright: PlaywrightApi,
  testInfo: TestInfo,
  ownedBooking: OwnedBooking,
): Promise<void> {
  await withIsolatedApiRequestContext(playwright, testInfo, async (requestContext) => {
    const bookingApi = new BookingApi(requestContext);
    if (!(await expectOwnedBookingState(bookingApi, ownedBooking))) {
      return;
    }

    const authApi = new AuthApi(requestContext);
    const token = await readAuthToken(await authApi.createToken(restfulBookerCredentials));
    await deleteOwnedBooking(bookingApi, ownedBooking, token);
  });
}

export async function withOwnedBookingCleanup(
  playwright: PlaywrightApi,
  testInfo: TestInfo,
  run: BookingTestBody,
): Promise<void> {
  let ownedBooking: OwnedBooking | undefined;
  let testFailed = false;
  let testFailure: unknown;

  const registerOwnedBooking: RegisterOwnedBooking = (bookingId, firstname) => {
    ownedBooking = { bookingId, firstname };
  };
  const markBookingDeleted: MarkBookingDeleted = (bookingId) => {
    if (ownedBooking?.bookingId === bookingId) {
      ownedBooking = undefined;
    }
  };

  try {
    await run(registerOwnedBooking, markBookingDeleted);
  } catch (error) {
    testFailed = true;
    testFailure = error;
  }

  if (ownedBooking) {
    try {
      await cleanupOwnedBooking(playwright, testInfo, ownedBooking);
    } catch (cleanupError) {
      reportFailure(
        testInfo,
        'booking-cleanup-failure',
        `Cleanup failed for owned booking ${ownedBooking.bookingId}`,
        cleanupError,
      );
      if (!testFailed) {
        throw cleanupError;
      }
    }
  }

  if (testFailed) {
    throw testFailure;
  }
}
