import type { Locator, Page } from '@playwright/test';
import { SecondaryHeader } from '../components/secondary-header.component';
import type { CustomerInformation } from '../test-data/checkout';

export class CheckoutInformationPage {
  readonly secondaryHeader: SecondaryHeader;
  readonly informationForm: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;

  constructor(readonly page: Page) {
    this.secondaryHeader = new SecondaryHeader(page);
    this.informationForm = page.getByRole('form', { name: 'Checkout information' });
    this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
    this.postalCodeInput = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.errorMessage = page.getByRole('alert');
  }

  async fillCustomerInformation(information: CustomerInformation): Promise<void> {
    await this.firstNameInput.fill(information.firstName);
    await this.lastNameInput.fill(information.lastName);
    await this.postalCodeInput.fill(information.postalCode);
  }

  async continue(): Promise<void> {
    await this.continueButton.click();
  }
}
