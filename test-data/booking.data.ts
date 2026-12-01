import { randomUUID } from 'node:crypto';
import type { AuthCredentials, Booking } from '../api/types';

export const restfulBookerCredentials: AuthCredentials = {
  username: 'admin',
  password: 'password123',
};

export const invalidRestfulBookerCredentials: AuthCredentials = {
  username: 'admin',
  password: 'not-a-valid-password',
};

export function api01BookingData(): { initial: Booking; updated: Booking } {
  const firstname = `API01-${randomUUID()}`;

  return {
    initial: {
      firstname,
      lastname: 'Lifecycle',
      totalprice: 321,
      depositpaid: true,
      bookingdates: {
        checkin: '2027-02-01',
        checkout: '2027-02-05',
      },
      additionalneeds: 'Breakfast',
    },
    updated: {
      firstname,
      lastname: 'LifecycleUpdated',
      totalprice: 654,
      depositpaid: false,
      bookingdates: {
        checkin: '2027-03-10',
        checkout: '2027-03-14',
      },
      additionalneeds: 'Late checkout',
    },
  };
}

export function api03BookingData(): { original: Booking; attemptedUpdate: Booking } {
  const firstname = `API03-${randomUUID()}`;

  return {
    original: {
      firstname,
      lastname: 'UnauthUpdate',
      totalprice: 321,
      depositpaid: true,
      bookingdates: {
        checkin: '2027-02-01',
        checkout: '2027-02-05',
      },
      additionalneeds: 'Original API03',
    },
    attemptedUpdate: {
      firstname,
      lastname: 'ShouldNotPersist',
      totalprice: 999,
      depositpaid: false,
      bookingdates: {
        checkin: '2027-03-10',
        checkout: '2027-03-14',
      },
      additionalneeds: 'Unauthorized change',
    },
  };
}

export function api04BookingData(): Booking {
  return {
    firstname: `API04-${randomUUID()}`,
    lastname: 'UnauthDelete',
    totalprice: 432,
    depositpaid: false,
    bookingdates: {
      checkin: '2027-04-01',
      checkout: '2027-04-05',
    },
    additionalneeds: 'Original API04',
  };
}
