import { test } from '../../src/fixtures/test-fixtures';
import { TEST_TAGS } from '../../src/constants/test-tags';
import productsData from '../../src/data/products-data.json';

test.describe('Shopping Cart Operations', () => {
  const BACKPACK = productsData.backpack.name;
  const BIKE_LIGHT = productsData.bikeLight.name;

  test(
    'TC-CART-01: Adding an item increments cart badge counter',
    { tag: [TEST_TAGS.SMOKE, TEST_TAGS.CART] },
    async ({ loggedInInventoryPage }) => {
      await loggedInInventoryPage.header.expectCartCount(0);
      await loggedInInventoryPage.addItemToCart(BACKPACK);
      await loggedInInventoryPage.header.expectCartCount(1);
    }
  );

  test(
    'TC-CART-02: Adding multiple items increments badge accurately',
    { tag: [TEST_TAGS.REGRESSION, TEST_TAGS.CART] },
    async ({ loggedInInventoryPage }) => {
      await loggedInInventoryPage.addItemToCart(BACKPACK);
      await loggedInInventoryPage.addItemToCart(BIKE_LIGHT);
      await loggedInInventoryPage.header.expectCartCount(2);
    }
  );

  test(
    'TC-CART-03: Removing an item from inventory page updates button and badge',
    { tag: [TEST_TAGS.REGRESSION, TEST_TAGS.CART] },
    async ({ loggedInInventoryPage }) => {
      await loggedInInventoryPage.addItemToCart(BACKPACK);
      await loggedInInventoryPage.header.expectCartCount(1);

      await loggedInInventoryPage.removeItemFromCart(BACKPACK);
      await loggedInInventoryPage.header.expectCartCount(0);
    }
  );

  test(
    'TC-CART-04: Removing an item from cart page removes row and updates badge',
    { tag: [TEST_TAGS.REGRESSION, TEST_TAGS.CART] },
    async ({ loggedInInventoryPage, cartPage }) => {
      await loggedInInventoryPage.addItemToCart(BACKPACK);
      await loggedInInventoryPage.addItemToCart(BIKE_LIGHT);
      await loggedInInventoryPage.header.openCart();

      await cartPage.expectItemInCart(BACKPACK);
      await cartPage.expectItemInCart(BIKE_LIGHT);

      await cartPage.removeItem(BACKPACK);
      await cartPage.expectItemNotInCart(BACKPACK);
      await cartPage.header.expectCartCount(1);
    }
  );
});
