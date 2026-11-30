import type { Locator, Page } from '@playwright/test';
import { ProductItem } from '../components/product-item.component';
import { SecondaryHeader } from '../components/secondary-header.component';

export class CartPage {
  readonly secondaryHeader: SecondaryHeader;
  readonly cartList: Locator;
  readonly cartItems: Locator;
  readonly checkoutButton: Locator;

  constructor(readonly page: Page) {
    this.secondaryHeader = new SecondaryHeader(page);
    this.cartList = page.getByTestId('cart-list');
    this.cartItems = page.getByTestId('inventory-item');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  getCartItem(productName: string): ProductItem {
    const root = this.cartItems.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(productName, { exact: true }),
    });
    return new ProductItem(root);
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
