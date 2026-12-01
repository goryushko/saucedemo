export interface AuthCredentials {
  readonly username: string;
  readonly password: string;
}

export interface AuthTokenResponse {
  readonly token: string;
}

export interface BookingDates {
  readonly checkin: string;
  readonly checkout: string;
}

export interface Booking {
  readonly firstname: string;
  readonly lastname: string;
  readonly totalprice: number;
  readonly depositpaid: boolean;
  readonly bookingdates: BookingDates;
  readonly additionalneeds: string;
}

export interface BookingCreationResponse {
  readonly bookingid: number;
  readonly booking: Booking;
}
