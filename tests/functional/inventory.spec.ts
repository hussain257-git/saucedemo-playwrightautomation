import { test, expect } from '../../src/fixtures/test-fixtures';
import { TEST_TAGS } from '../../src/constants/test-tags';
import productsData from '../../src/data/products-data.json';
import { SortOrder } from '../../src/types/product.types';

test.describe('Product Catalog & Sorting Validation', () => {
  test(
    'TC-PROD-01: Default product catalog should display 6 items',
    { tag: [TEST_TAGS.SMOKE] },
    async ({ loggedInInventoryPage }) => {
      const count = await loggedInInventoryPage.getProductCount();
      expect(count).toBe(productsData.expectedCatalogCount);
    }
  );

  test(
    'TC-PROD-02: Sort products alphabetically from Z to A',
    { tag: [TEST_TAGS.REGRESSION] },
    async ({ loggedInInventoryPage }) => {
      await loggedInInventoryPage.selectSortOption(productsData.sortOptions.nameDescending as SortOrder);
      const productNames = await loggedInInventoryPage.getAllProductNames();

      const sortedExpected = [...productNames].sort((a, b) => b.localeCompare(a));
      expect(productNames).toEqual(sortedExpected);
    }
  );

  test(
    'TC-PROD-03: Sort products by price from Low to High',
    { tag: [TEST_TAGS.REGRESSION] },
    async ({ loggedInInventoryPage }) => {
      await loggedInInventoryPage.selectSortOption(productsData.sortOptions.priceLowToHigh as SortOrder);
      const prices = await loggedInInventoryPage.getAllProductPrices();

      const sortedExpected = [...prices].sort((a, b) => a - b);
      expect(prices).toEqual(sortedExpected);
    }
  );

  test(
    'TC-PROD-04: Sort products by price from High to Low',
    { tag: [TEST_TAGS.REGRESSION] },
    async ({ loggedInInventoryPage }) => {
      await loggedInInventoryPage.selectSortOption(productsData.sortOptions.priceHighToLow as SortOrder);
      const prices = await loggedInInventoryPage.getAllProductPrices();

      const sortedExpected = [...prices].sort((a, b) => b - a);
      expect(prices).toEqual(sortedExpected);
    }
  );

  test(
    'TC-PROD-05: Product card displays accurate title, description, and price',
    { tag: [TEST_TAGS.REGRESSION] },
    async ({ loggedInInventoryPage }) => {
      const details = await loggedInInventoryPage.getProductDetails(productsData.backpack.name);
      expect(details.name).toBe(productsData.backpack.name);
      expect(details.price).toBe(productsData.backpack.price);
      expect(details.priceFormatted).toBe(productsData.backpack.priceFormatted);
      expect(details.description).toContain(productsData.backpack.description);
    }
  );
});
