import type { Locator, Page } from '@playwright/test';
import { SecondaryHeader } from '../components/secondary-header.component';

export class CheckoutCompletePage {
  readonly secondaryHeader: SecondaryHeader;
  readonly confirmationHeading: Locator;
  readonly confirmationMessage: Locator;
  readonly cartBadge: Locator;

  constructor(readonly page: Page) {
    this.secondaryHeader = new SecondaryHeader(page);
    this.confirmationHeading = page.getByText('Thank you for your order!', { exact: true });
    this.confirmationMessage = page.getByText(
      'Your order has been dispatched, and will arrive just as fast as the pony can get there!',
      { exact: true },
    );
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }
}
