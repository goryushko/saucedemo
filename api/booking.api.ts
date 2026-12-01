import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { Booking } from './types';

function jsonHeaders(token?: string): Record<string, string> {
  return {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...(token === undefined ? {} : { Cookie: `token=${token}` }),
  };
}

export class BookingApi {
  constructor(private readonly request: APIRequestContext) {}

  createBooking(booking: Booking): Promise<APIResponse> {
    return this.request.post('/booking', {
      data: booking,
      headers: jsonHeaders(),
    });
  }

  getBooking(bookingId: number): Promise<APIResponse> {
    return this.request.get(`/booking/${bookingId}`, {
      headers: { Accept: 'application/json' },
    });
  }

  updateBooking(
    bookingId: number,
    booking: Booking,
    token?: string,
  ): Promise<APIResponse> {
    return this.request.put(`/booking/${bookingId}`, {
      data: booking,
      headers: jsonHeaders(token),
    });
  }

  deleteBooking(bookingId: number, token?: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${bookingId}`, {
      headers: jsonHeaders(token),
    });
  }
}
