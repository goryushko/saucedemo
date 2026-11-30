import type { Locator, Page } from '@playwright/test';

export class SecondaryHeader {
  readonly root: Locator;
  readonly title: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId('secondary-header');
    this.title = this.root.getByTestId('title');
  }
}
