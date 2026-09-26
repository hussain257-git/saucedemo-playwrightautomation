import { test } from '../../src/fixtures/test-fixtures';
import { APP_ROUTES } from '../../src/constants/app-routes';
import { TEST_TAGS } from '../../src/constants/test-tags';
import { ERROR_MESSAGES } from '../../src/constants/error-messages';
import checkoutData from '../../src/data/checkout-data.json';
import productsData from '../../src/data/products-data.json';

test.describe('End-to-End Purchase Flow', () => {
  const BACKPACK = productsData.backpack.name;
  const FLEECE_JACKET = productsData.fleeceJacket.name;

  test(
    'TC-E2E-01: Complete checkout journey from product selection to confirmation',
    { tag: [TEST_TAGS.SMOKE, TEST_TAGS.E2E, TEST_TAGS.CHECKOUT] },
    async ({
      loggedInInventoryPage,
      cartPage,
      checkoutStepOnePage,
      checkoutStepTwoPage,
      checkoutCompletePage,
    }) => {
      // 1. Add items to cart
      await loggedInInventoryPage.addItemToCart(BACKPACK);
      await loggedInInventoryPage.addItemToCart(FLEECE_JACKET);
      await loggedInInventoryPage.header.expectCartCount(2);

      // 2. Open cart and verify items
      await loggedInInventoryPage.header.openCart();
      await cartPage.expectPageTitle('Your Cart');
      await cartPage.expectItemInCart(BACKPACK);
      await cartPage.expectItemInCart(FLEECE_JACKET);

      // 3. Initiate checkout
      await cartPage.proceedToCheckout();
      await checkoutStepOnePage.expectPageTitle('Checkout: Your Information');

      // 4. Fill shipping information
      await checkoutStepOnePage.fillCustomerInformation(checkoutData.validCustomer);

      // 5. Checkout Overview & Price Verification
      await checkoutStepTwoPage.expectPageTitle('Checkout: Overview');
      await checkoutStepTwoPage.verifyPriceCalculations();

      // 6. Complete purchase
      await checkoutStepTwoPage.finishCheckout();

      // 7. Verify order completion confirmation
      await checkoutCompletePage.expectPageTitle('Checkout: Complete!');
      await checkoutCompletePage.expectOrderCompletion();

      // 8. Return to catalog and verify clean cart
      await checkoutCompletePage.backHome();
      await loggedInInventoryPage.expectPageUrl(new RegExp(APP_ROUTES.INVENTORY));
      await loggedInInventoryPage.header.expectCartCount(0);
    }
  );

  test(
    'TC-E2E-02: Checkout step one validates required fields',
    { tag: [TEST_TAGS.REGRESSION, TEST_TAGS.CHECKOUT] },
    async ({ loggedInInventoryPage, cartPage, checkoutStepOnePage }) => {
      await loggedInInventoryPage.addItemToCart(BACKPACK);
      await loggedInInventoryPage.header.openCart();
      await cartPage.proceedToCheckout();

      // Missing First Name
      await checkoutStepOnePage.fillCustomerInformation(
        checkoutData.invalidCustomers.missingFirstName
      );
      await checkoutStepOnePage.expectErrorMessage(ERROR_MESSAGES.FIRST_NAME_REQUIRED);

      // Missing Last Name
      await checkoutStepOnePage.fillCustomerInformation(
        checkoutData.invalidCustomers.missingLastName
      );
      await checkoutStepOnePage.expectErrorMessage(ERROR_MESSAGES.LAST_NAME_REQUIRED);

      // Missing Postal Code
      await checkoutStepOnePage.fillCustomerInformation(
        checkoutData.invalidCustomers.missingPostalCode
      );
      await checkoutStepOnePage.expectErrorMessage(ERROR_MESSAGES.POSTAL_CODE_REQUIRED);
    }
  );
});
