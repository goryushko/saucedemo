import { expect, test } from '../../fixtures/test.fixture';
import { customerInformation, taxRate } from '../../test-data/checkout';
import { backpack, backpackQuantity } from '../../test-data/products';
import { parsePriceToCents } from '../../utils/price.utils';

test.describe('Checkout', () => {
  test('TC06 - Verify checkout order summary and totals', async ({
    authenticatedInventoryPage: inventoryPage,
    cartPage,
    checkoutInformationPage,
    checkoutOverviewPage,
  }) => {
    await inventoryPage.addProductToCart(backpack);
    await inventoryPage.openCart();
    await cartPage.proceedToCheckout();

    await expect(checkoutInformationPage.secondaryHeader.title).toBeVisible();
    await expect(checkoutInformationPage.secondaryHeader.title).toHaveText(
      'Checkout: Your Information',
    );
    await checkoutInformationPage.fillCustomerInformation(customerInformation);
    await checkoutInformationPage.continue();

    await expect(checkoutOverviewPage.page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(checkoutOverviewPage.secondaryHeader.title).toBeVisible();
    await expect(checkoutOverviewPage.secondaryHeader.title).toHaveText('Checkout: Overview');
    await expect(checkoutOverviewPage.orderItems).toHaveCount(1);
    const item = checkoutOverviewPage.getOrderItem(backpack.name);
    await expect(item.name).toHaveText(backpack.name);
    await expect(item.quantity).toHaveText(String(backpackQuantity));
    await expect(item.price).toHaveText(backpack.price);
    await expect(checkoutOverviewPage.paymentInformation).toHaveText('SauceCard #31337');
    await expect(checkoutOverviewPage.shippingInformation).toHaveText(
      'Free Pony Express Delivery!',
    );

    const expectedSubtotalCents = parsePriceToCents(backpack.price) * backpackQuantity;
    const expectedTaxCents = Math.round(expectedSubtotalCents * taxRate);
    const expectedTotalCents = expectedSubtotalCents + expectedTaxCents;

    await expect(checkoutOverviewPage.itemTotal).toHaveText(
      `Item total: $${(expectedSubtotalCents / 100).toFixed(2)}`,
    );
    await expect(checkoutOverviewPage.tax).toHaveText(
      `Tax: $${(expectedTaxCents / 100).toFixed(2)}`,
    );
    await expect(checkoutOverviewPage.total).toHaveText(
      `Total: $${(expectedTotalCents / 100).toFixed(2)}`,
    );

    const itemPriceCents = parsePriceToCents(await item.price.innerText());
    const quantity = Number(await item.quantity.innerText());
    const subtotalCents = parsePriceToCents(
      (await checkoutOverviewPage.itemTotal.innerText()).replace('Item total: ', ''),
    );
    const taxCents = parsePriceToCents(
      (await checkoutOverviewPage.tax.innerText()).replace('Tax: ', ''),
    );
    const totalCents = parsePriceToCents(
      (await checkoutOverviewPage.total.innerText()).replace('Total: ', ''),
    );

    expect(quantity).toBe(backpackQuantity);
    expect(subtotalCents).toBe(expectedSubtotalCents);
    expect(taxCents).toBe(expectedTaxCents);
    expect(totalCents).toBe(expectedTotalCents);
    expect(subtotalCents).toBe(itemPriceCents * quantity);
    expect(totalCents).toBe(subtotalCents + taxCents);
  });

  test('TC07 - Complete purchase', async ({
    authenticatedInventoryPage: inventoryPage,
    cartPage,
    checkoutInformationPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    await inventoryPage.addProductToCart(backpack);
    await inventoryPage.openCart();
    await cartPage.proceedToCheckout();

    await checkoutInformationPage.fillCustomerInformation(customerInformation);
    await checkoutInformationPage.continue();
    await expect(checkoutOverviewPage.secondaryHeader.title).toBeVisible();
    await expect(checkoutOverviewPage.secondaryHeader.title).toHaveText('Checkout: Overview');
    await checkoutOverviewPage.finish();

    await expect(checkoutCompletePage.page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(checkoutCompletePage.secondaryHeader.title).toBeVisible();
    await expect(checkoutCompletePage.secondaryHeader.title).toHaveText('Checkout: Complete!');
    await expect(checkoutCompletePage.confirmationHeading).toBeVisible();
    await expect(checkoutCompletePage.confirmationMessage).toBeVisible();
    await expect(checkoutCompletePage.cartBadge).toHaveCount(0);
  });

  test('TC10 - Continue checkout with missing customer information', async ({
    authenticatedInventoryPage: inventoryPage,
    cartPage,
    checkoutInformationPage,
  }) => {
    await inventoryPage.addProductToCart(backpack);
    await inventoryPage.openCart();
    await cartPage.proceedToCheckout();

    await expect(checkoutInformationPage.secondaryHeader.title).toBeVisible();
    await expect(checkoutInformationPage.secondaryHeader.title).toHaveText(
      'Checkout: Your Information',
    );
    await expect(checkoutInformationPage.firstNameInput).toHaveValue('');
    await expect(checkoutInformationPage.lastNameInput).toHaveValue('');
    await expect(checkoutInformationPage.postalCodeInput).toHaveValue('');
    await checkoutInformationPage.continue();

    await expect(checkoutInformationPage.page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(checkoutInformationPage.errorMessage).toBeVisible();
    await expect(checkoutInformationPage.errorMessage).toHaveText('Error: First Name is required');
    await expect(checkoutInformationPage.informationForm).toBeVisible();
    await expect(checkoutInformationPage.secondaryHeader.title).toBeVisible();
    await expect(checkoutInformationPage.secondaryHeader.title).toHaveText(
      'Checkout: Your Information',
    );
  });
});
