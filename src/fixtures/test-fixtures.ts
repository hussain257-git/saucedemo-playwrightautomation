import { test as base, expect, Page } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { InventoryPage } from '../pages/inventory.page';
import { CartPage } from '../pages/cart.page';
import { CheckoutStepOnePage } from '../pages/checkout-step-one.page';
import { CheckoutStepTwoPage } from '../pages/checkout-step-two.page';
import { CheckoutCompletePage } from '../pages/checkout-complete.page';
import { Logger } from '../utils/logger';
import { TestDataFactory } from '../utils/test-data-factory';
import testUsers from '../data/test-users.json';
import path from 'path';
import fs from 'fs';
import { getSaucePassword } from '../config/environment';

const STANDARD_USER_AUTH_FILE = path.resolve(__dirname, '../../playwright/.auth/standard-user.json');

interface AppFixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutStepOnePage: CheckoutStepOnePage;
  checkoutStepTwoPage: CheckoutStepTwoPage;
  checkoutCompletePage: CheckoutCompletePage;
  /**
   * Preserved: In-memory authenticated session for standard_user.
   */
  loggedInInventoryPage: InventoryPage;
  /**
   * Session-reused authenticated page using persisted storageState.
   */
  authenticatedPage: Page;
  /**
   * Reusable Logger instance scoped to the test.
   */
  testLogger: Logger;
  /**
   * Data factory utility for dynamic test data generation.
   */
  dataFactory: typeof TestDataFactory;
}

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  checkoutStepOnePage: async ({ page }, use) => {
    await use(new CheckoutStepOnePage(page));
  },

  checkoutStepTwoPage: async ({ page }, use) => {
    await use(new CheckoutStepTwoPage(page));
  },

  checkoutCompletePage: async ({ page }, use) => {
    await use(new CheckoutCompletePage(page));
  },

  testLogger: async ({ baseURL: _baseURL }, use, testInfo) => {
    const logger = new Logger(testInfo.title);
    try {
      await use(logger);
    } finally {
      const output = logger.toText();
      if (output) {
        await testInfo.attach('test-log.txt', {
          body: output,
          contentType: 'text/plain',
        });
      }
    }
  },

  dataFactory: async ({ baseURL: _baseURL }, use) => {
    await use(TestDataFactory);
  },

  loggedInInventoryPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(
      testUsers.users.standard.username,
      getSaucePassword()
    );
    const inventoryPage = new InventoryPage(page);
    await inventoryPage.expectPageTitle('Products');
    await use(inventoryPage);
  },

  authenticatedPage: async ({ browser }, use) => {
    if (!fs.existsSync(STANDARD_USER_AUTH_FILE)) {
      throw new Error(
        'Standard-user storage state is missing. Run the Playwright setup project before this test.'
      );
    }
    const context = await browser.newContext({ storageState: STANDARD_USER_AUTH_FILE });
    try {
      await use(await context.newPage());
    } finally {
      await context.close();
    }
  },
});

export { expect };
