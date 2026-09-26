import { test } from '../../src/fixtures/test-fixtures';
import { APP_ROUTES } from '../../src/constants/app-routes';
import { TEST_TAGS } from '../../src/constants/test-tags';

test.describe('Session & Logout Verification', () => {
  test(
    'TC-LOGOUT-01: User can log out via burger menu',
    { tag: [TEST_TAGS.SMOKE, TEST_TAGS.AUTH] },
    async ({ loggedInInventoryPage, loginPage }) => {
      // Open navigation drawer
      await loggedInInventoryPage.header.openMenu();

      // Click logout
      await loggedInInventoryPage.menu.clickLogout();

      // Assert redirected to Login screen
      await loginPage.expectPageUrl(new RegExp(APP_ROUTES.LOGIN));
      await loginPage.expectLoginFormVisible();
    }
  );
});
