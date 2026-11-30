import type { Locator, Page } from '@playwright/test';
import { SecondaryHeader } from '../components/secondary-header.component';
import type { Product } from '../test-data/products';

export class InventoryPage {
  readonly secondaryHeader: SecondaryHeader;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly sortProducts: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(readonly page: Page) {
    this.secondaryHeader = new SecondaryHeader(page);
    this.productCards = page.getByTestId('inventory-item');
    this.productNames = page.getByTestId('inventory-item-name');
    this.productPrices = page.getByTestId('inventory-item-price');
    this.sortProducts = page.getByRole('combobox', { name: 'Sort products' });
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  getProductCard(productName: string): Locator {
    return this.productCards.filter({
      has: this.page.getByTestId('inventory-item-name').getByText(productName, { exact: true }),
    });
  }

  getProductName(productName: string): Locator {
    return this.getProductCard(productName).getByTestId('inventory-item-name');
  }

  getProductPrice(productName: string): Locator {
    return this.getProductCard(productName).getByTestId('inventory-item-price');
  }

  getProductImage(productName: string): Locator {
    return this.getProductCard(productName).getByRole('img', { name: productName });
  }

  getAddToCartButton(productName: string): Locator {
    return this.getProductCard(productName).getByRole('button', { name: 'Add to cart' });
  }

  getRemoveButton(productName: string): Locator {
    return this.getProductCard(productName).getByRole('button', { name: 'Remove' });
  }

  async getProductNames(): Promise<string[]> {
    return (await this.productNames.allTextContents()).map((name) => name.trim());
  }

  async getProductPrices(): Promise<string[]> {
    return (await this.productPrices.allTextContents()).map((price) => price.trim());
  }

  async addProductToCart(product: Product): Promise<void> {
    await this.getAddToCartButton(product.name).click();
  }

  async removeProductFromCart(product: Product): Promise<void> {
    await this.getRemoveButton(product.name).click();
  }

  async sortByPriceAscending(): Promise<void> {
    await this.sortProducts.selectOption({ label: 'Price (low to high)' });
  }

  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
