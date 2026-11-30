import type { Locator, Page } from '@playwright/test';
import { ProductItem } from '../components/product-item.component';
import { SecondaryHeader } from '../components/secondary-header.component';

export class CheckoutOverviewPage {
  readonly secondaryHeader: SecondaryHeader;
  readonly orderItems: Locator;
  readonly paymentInformation: Locator;
  readonly shippingInformation: Locator;
  readonly itemTotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;

  constructor(readonly page: Page) {
    this.secondaryHeader = new SecondaryHeader(page);
    this.orderItems = page.getByTestId('inventory-item');
    this.paymentInformation = page.getByTestId('payment-info-value');
    this.shippingInformation = page.getByTestId('shipping-info-value');
    this.itemTotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByRole('button', { name: 'Finish' });
  }

  getOrderItem(productName: string): ProductItem {
    const root = this.orderItems.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(productName, { exact: true }),
    });
    return new ProductItem(root);
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}
