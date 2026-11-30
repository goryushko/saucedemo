import { expect, test } from '../../fixtures/test.fixture';
import { backpack, backpackQuantity } from '../../test-data/products';

test.describe('Cart', () => {
  test('TC04 - Add a product to the cart', async ({
    authenticatedInventoryPage: inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.addProductToCart(backpack);

    await expect(inventoryPage.getRemoveButton(backpack.name)).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText(String(backpackQuantity));

    await inventoryPage.openCart();
    await expect(cartPage.secondaryHeader.title).toBeVisible();
    await expect(cartPage.secondaryHeader.title).toHaveText('Your Cart');
    const item = cartPage.getCartItem(backpack.name);
    await expect(item.root).toHaveCount(1);
    await expect(item.quantity).toHaveText(String(backpackQuantity));
    await expect(item.name).toHaveText(backpack.name);
    await expect(item.price).toHaveText(backpack.price);
  });

  test('TC05 - Remove a product from the cart', async ({
    authenticatedInventoryPage: inventoryPage,
    cartPage,
  }) => {
    await inventoryPage.addProductToCart(backpack);
    await expect(inventoryPage.cartBadge).toHaveText(String(backpackQuantity));

    await inventoryPage.removeProductFromCart(backpack);
    await expect(inventoryPage.cartBadge).toHaveCount(0);
    await expect(inventoryPage.getAddToCartButton(backpack.name)).toBeVisible();

    await inventoryPage.openCart();
    await expect(cartPage.secondaryHeader.title).toBeVisible();
    await expect(cartPage.secondaryHeader.title).toHaveText('Your Cart');
    await expect(cartPage.cartItems).toHaveCount(0);
    await expect(cartPage.cartList).not.toContainText(backpack.name);
  });
});
