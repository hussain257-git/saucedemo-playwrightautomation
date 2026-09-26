import { test, expect } from '../../src/fixtures/test-fixtures';
import { APP_ROUTES } from '../../src/constants/app-routes';
import { TEST_TAGS } from '../../src/constants/test-tags';

test.describe('Session Reuse with StorageState', () => {
  test(
    'TC-AUTH-06: Direct access to Inventory page bypassing login via storageState',
    { tag: [TEST_TAGS.AUTH, TEST_TAGS.SMOKE] },
    async ({ authenticatedPage }) => {
      // Navigate directly to protected route without going through login form
      await authenticatedPage.goto(APP_ROUTES.INVENTORY);

      // Verify immediate authenticated access
      await expect(authenticatedPage.locator('.title')).toHaveText('Products');
      await expect(authenticatedPage.locator('[data-test="inventory-item"]')).toHaveCount(6);
    }
  );
});
