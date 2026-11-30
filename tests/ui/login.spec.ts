import { expect, test } from '../../fixtures/test.fixture';
import { products } from '../../test-data/products';
import { emptyCredentials, invalidPasswordUser, standardUser } from '../../test-data/users';

test.describe('Login', () => {
  test('TC01 - Successful login', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.goto();
    await loginPage.login(standardUser);

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.secondaryHeader.title).toBeVisible();
    await expect(inventoryPage.secondaryHeader.title).toHaveText('Products');
    await expect(inventoryPage.productCards).toHaveCount(products.length);
  });

  test('TC08 - Login with invalid password', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.goto();
    await loginPage.login(invalidPasswordUser);

    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(
      'Epic sadface: Username and password do not match any user in this service',
    );
    await expect(inventoryPage.secondaryHeader.title).toHaveCount(0);
  });

  test('TC09 - Login with empty credentials', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.goto();
    await loginPage.login(emptyCredentials);

    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText('Epic sadface: Username is required');
    await expect(inventoryPage.secondaryHeader.title).toHaveCount(0);
  });
});
