import { expect, test } from '../../fixtures/test.fixture';
import { products } from '../../test-data/products';
import { parsePriceToCents } from '../../utils/price.utils';

test.describe('Catalog', () => {
  test('TC02 - Catalog product names, prices, and images', async ({
    authenticatedInventoryPage: inventoryPage,
  }) => {
    await expect(inventoryPage.productCards).toHaveCount(products.length);

    for (const product of products) {
      const image = inventoryPage.getProductImage(product.name);

      await expect(inventoryPage.getProductName(product.name)).toHaveText(product.name);
      await expect(inventoryPage.getProductPrice(product.name)).toHaveText(product.price);
      await expect(image).toBeVisible();
      await expect(image).toHaveAttribute('alt', product.name);
      await expect
        .poll(() =>
          image.evaluate((element) => {
            const imageElement = element as HTMLImageElement;
            return (
              imageElement.complete &&
              imageElement.naturalWidth > 0 &&
              imageElement.naturalHeight > 0
            );
          }),
        )
        .toBe(true);
    }
  });

  test(
    'TC03 - Sort products by price ascending',
    async ({ authenticatedInventoryPage: inventoryPage }) => {
      const namesBeforeSort = await inventoryPage.getProductNames();
      await expect(inventoryPage.productCards).toHaveCount(products.length);

      await inventoryPage.sortByPriceAscending();

      await expect(inventoryPage.sortProducts).toHaveValue('lohi');
      await expect(inventoryPage.productCards).toHaveCount(products.length);
      const namesAfterSort = await inventoryPage.getProductNames();
      expect([...namesAfterSort].sort()).toEqual([...namesBeforeSort].sort());

      for (const product of products) {
        await expect(inventoryPage.getProductPrice(product.name)).toHaveText(product.price);
      }

      const pricesInCents = (await inventoryPage.getProductPrices()).map(parsePriceToCents);
      expect(pricesInCents).toEqual([...pricesInCents].sort((first, second) => first - second));
    },
  );
});
