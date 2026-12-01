import { expect, test } from '@playwright/test';
import type { APIResponse, TestInfo } from '@playwright/test';
import { AuthApi } from '../../api/auth.api';
import { BookingApi } from '../../api/booking.api';
import type { Booking, BookingCreationResponse } from '../../api/types';
import {
  expectMediaType,
  expectPlainTextResponse,
  extractBookingId,
  readAuthToken,
} from './api-assertions';
import {
  withIsolatedApiRequestContext,
  withOwnedBookingCleanup,
} from './booking-cleanup';
import {
  api01BookingData,
  api03BookingData,
  api04BookingData,
  restfulBookerCredentials,
} from '../../test-data/booking.data';

async function createAndRegisterBooking(
  bookingApi: BookingApi,
  booking: Booking,
  registerOwnedBooking: (bookingId: number, firstname: string) => void,
  testInfo: TestInfo,
): Promise<number> {
  let bookingRegistered = false;

  try {
    const response = await bookingApi.createBooking(booking);
    expectMediaType(response, 'application/json');
    const body: unknown = await response.json();
    const bookingId = extractBookingId(body);

    registerOwnedBooking(bookingId, booking.firstname);
    bookingRegistered = true;

    expect(response.status()).toBe(200);
    const expectedResponse: BookingCreationResponse = { bookingid: bookingId, booking };
    expect(body).toEqual(expectedResponse);
    return bookingId;
  } catch (error) {
    if (!bookingRegistered) {
      const detail = error instanceof Error ? error.message : String(error);
      const description =
        `Booking creation outcome may be uncertain; a booking may exist but cannot be safely identified for cleanup. ` +
        `No search or creation retry will be attempted. Original failure: ${detail}`;
      testInfo.annotations.push({ type: 'booking-id-unavailable', description });
      console.error(description);
    }
    throw error;
  }
}

async function expectBookingResponse(
  response: APIResponse,
  expectedBooking: Booking,
): Promise<void> {
  expect(response.status()).toBe(200);
  expectMediaType(response, 'application/json');
  const body: unknown = await response.json();
  expect(body).toEqual(expectedBooking);
}

test('API01 - Complete booking lifecycle', async ({ playwright, request }) => {
  const testInfo = test.info();
  const bookingApi = new BookingApi(request);
  const authApi = new AuthApi(request);
  const { initial, updated } = api01BookingData();

  await withOwnedBookingCleanup(playwright, testInfo, async (register, markDeleted) => {
    const token = await test.step('Authenticate and verify token', async () => {
      return readAuthToken(await authApi.createToken(restfulBookerCredentials));
    });

    const bookingId = await test.step('Create booking and verify response', async () => {
      return createAndRegisterBooking(bookingApi, initial, register, testInfo);
    });

    await test.step('Retrieve and verify created booking', async () => {
      await expectBookingResponse(await bookingApi.getBooking(bookingId), initial);
    });

    await test.step('Update booking with token authorization', async () => {
      const response = await bookingApi.updateBooking(bookingId, updated, token);
      await expectBookingResponse(response, updated);
    });

    await test.step('Retrieve and verify updated booking', async () => {
      await expectBookingResponse(await bookingApi.getBooking(bookingId), updated);
    });

    await test.step('Delete booking with token authorization', async () => {
      const response = await bookingApi.deleteBooking(bookingId, token);
      await expectPlainTextResponse(response, 201, 'Created');
    });

    await test.step('Verify deleted booking is absent', async () => {
      await expectPlainTextResponse(
        await bookingApi.getBooking(bookingId),
        404,
        'Not Found',
      );
      markDeleted(bookingId);
    });
  });
});

test('API03 - Update booking without authorization', async ({ playwright, request }) => {
  const testInfo = test.info();
  const { original, attemptedUpdate } = api03BookingData();

  await withOwnedBookingCleanup(playwright, testInfo, async (register) => {
    const bookingId = await test.step('Create dedicated booking', async () => {
      return createAndRegisterBooking(
        new BookingApi(request),
        original,
        register,
        testInfo,
      );
    });

    await withIsolatedApiRequestContext(playwright, testInfo, async (requestContext) => {
      const bookingApi = new BookingApi(requestContext);

      await test.step('Reject update without authentication', async () => {
        const response = await bookingApi.updateBooking(bookingId, attemptedUpdate);
        await expectPlainTextResponse(response, 403, 'Forbidden');
      });

      await test.step('Verify original booking remains unchanged', async () => {
        await expectBookingResponse(await bookingApi.getBooking(bookingId), original);
      });
    });
  });
});

test('API04 - Delete booking without authorization', async ({ playwright, request }) => {
  const testInfo = test.info();
  const booking = api04BookingData();

  await withOwnedBookingCleanup(playwright, testInfo, async (register) => {
    const bookingId = await test.step('Create dedicated booking', async () => {
      return createAndRegisterBooking(new BookingApi(request), booking, register, testInfo);
    });

    await withIsolatedApiRequestContext(playwright, testInfo, async (requestContext) => {
      const bookingApi = new BookingApi(requestContext);

      await test.step('Reject deletion without authentication', async () => {
        const response = await bookingApi.deleteBooking(bookingId);
        await expectPlainTextResponse(response, 403, 'Forbidden');
      });

      await test.step('Verify booking remains unchanged', async () => {
        await expectBookingResponse(await bookingApi.getBooking(bookingId), booking);
      });
    });
  });
});
