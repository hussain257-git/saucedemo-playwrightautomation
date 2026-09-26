import { test } from '../../src/fixtures/test-fixtures';
import { ERROR_MESSAGES } from '../../src/constants/error-messages';
import { APP_ROUTES } from '../../src/constants/app-routes';
import { TEST_TAGS } from '../../src/constants/test-tags';
import testUsers from '../../src/data/test-users.json';
import { getSaucePassword } from '../../src/config/environment';

test.describe('Authentication Functionality', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test(
    'TC-AUTH-01: Standard user should log in successfully',
    { tag: [TEST_TAGS.SMOKE, TEST_TAGS.AUTH] },
    async ({ loginPage, inventoryPage }) => {
      await loginPage.login(
        testUsers.users.standard.username,
        getSaucePassword()
      );

      await inventoryPage.expectPageUrl(new RegExp(APP_ROUTES.INVENTORY));
      await inventoryPage.expectPageTitle('Products');
    }
  );

  test(
    'TC-AUTH-02: Locked out user should see error banner',
    { tag: [TEST_TAGS.REGRESSION, TEST_TAGS.AUTH] },
    async ({ loginPage }) => {
      await loginPage.login(
        testUsers.users.lockedOut.username,
        getSaucePassword()
      );

      await loginPage.expectErrorMessage(ERROR_MESSAGES.LOCKED_OUT_USER);
    }
  );

  test(
    'TC-AUTH-03: Invalid credentials should display error message',
    { tag: [TEST_TAGS.REGRESSION, TEST_TAGS.AUTH] },
    async ({ loginPage }) => {
      await loginPage.login(
        testUsers.invalidCredentials.username,
        testUsers.invalidCredentials.password
      );
      await loginPage.expectErrorMessage(ERROR_MESSAGES.INVALID_CREDENTIALS);
    }
  );

  test(
    'TC-AUTH-04: Submitting empty username should trigger validation',
    { tag: [TEST_TAGS.REGRESSION, TEST_TAGS.AUTH] },
    async ({ loginPage }) => {
      await loginPage.login(
        testUsers.emptyInputs.emptyUsername,
        getSaucePassword()
      );
      await loginPage.expectErrorMessage(ERROR_MESSAGES.USERNAME_REQUIRED);
    }
  );

  test(
    'TC-AUTH-05: Submitting empty password should trigger validation',
    { tag: [TEST_TAGS.REGRESSION, TEST_TAGS.AUTH] },
    async ({ loginPage }) => {
      await loginPage.login(
        testUsers.users.standard.username,
        testUsers.emptyInputs.emptyPassword
      );
      await loginPage.expectErrorMessage(ERROR_MESSAGES.PASSWORD_REQUIRED);
    }
  );
});
