export interface CustomerInformation {
  readonly firstName: string;
  readonly lastName: string;
  readonly postalCode: string;
}
// Observed SauceDemo tax rate: 8% of the order subtotal.
export const taxRate = 0.08;

export const customerInformation: CustomerInformation = {
  firstName: 'Test',
  lastName: 'Customer',
  postalCode: '12345',
};
