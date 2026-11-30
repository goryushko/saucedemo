import type { Locator } from '@playwright/test';

export class ProductItem {
  readonly name: Locator;
  readonly price: Locator;
  readonly quantity: Locator;

  constructor(readonly root: Locator) {
    this.name = root.getByTestId('inventory-item-name');
    this.price = root.getByTestId('inventory-item-price');
    this.quantity = root.getByTestId('item-quantity');
  }
}
