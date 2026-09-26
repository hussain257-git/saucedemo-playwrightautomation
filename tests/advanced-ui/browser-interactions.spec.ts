import { test, expect } from '../../src/fixtures/test-fixtures';
import { TEST_TAGS } from '../../src/constants/test-tags';
import testUsers from '../../src/data/test-users.json';
import path from 'path';
import { getSaucePassword } from '../../src/config/environment';

test.describe('Advanced Browser Interactions: Popups, Locators & Keyboard', () => {
  test(
    'TC-ADV-11: Accessible label, title, and alt-text locators resolve controls',
    { tag: [TEST_TAGS.ADVANCED_UI, TEST_TAGS.REGRESSION] },
    async ({ page }) => {
      const sandboxPath = path.resolve(__dirname, '../fixtures/advanced-controls.html');
      await page.goto(`file:///${sandboxPath.replace(/\\/g, '/')}`);

      await page.getByLabel('Enable Feature Flag').check();
      await expect(page.getByLabel('Enable Feature Flag')).toBeChecked();
      await expect(page.getByAltText('Sample accessible image')).toBeVisible();
      await page.getByTitle('Tooltip action').click();
      await expect(page.getByText('Title locator worked')).toBeVisible();
    }
  );

  test(
    'TC-ADV-07: Handle multiple tabs and popup windows via page.waitForEvent("popup")',
    { tag: [TEST_TAGS.ADVANCED_UI, TEST_TAGS.SMOKE] },
    async ({ page }) => {
      const sandboxPath = path.resolve(__dirname, '../fixtures/advanced-controls.html');
      const sandboxUrl = `file:///${sandboxPath.replace(/\\/g, '/')}`;
      await page.goto(sandboxUrl);

      const popupLink = page.locator('#popup-tab-link');
      await expect(popupLink).toBeVisible();

      const [popup] = await Promise.all([
        page.waitForEvent('popup'),
        popupLink.click(),
      ]);

      expect(popup).toBeTruthy();
      expect(popup.url()).toContain('about:blank');
      await popup.close();
      expect(popup.isClosed()).toBe(true);
    }
  );

  test(
    'TC-ADV-08: Type into the login field using keyboard input',
    { tag: [TEST_TAGS.ADVANCED_UI, TEST_TAGS.REGRESSION] },
    async ({ page, loginPage }) => {
      await loginPage.goto();

      const usernameInput = page.getByPlaceholder('Username');
      await expect(usernameInput).toBeVisible();
      await usernameInput.pressSequentially(testUsers.users.standard.username, { delay: 15 });
      await expect(usernameInput).toHaveValue(testUsers.users.standard.username);
    }
  );

  test(
    'TC-ADV-10: Multi-context isolation: simultaneous independent user sessions in one test',
    { tag: [TEST_TAGS.ADVANCED_UI, TEST_TAGS.REGRESSION] },
    async ({ browser }) => {
      // User Context 1: standard_user
      const context1 = await browser.newContext();
      const page1 = await context1.newPage();
      await page1.goto('https://www.saucedemo.com/');
      await page1.fill('[data-test="username"]', testUsers.users.standard.username);
      await page1.getByTestId('password').fill(getSaucePassword());
      await page1.getByRole('button', { name: 'Login' }).click();
      await expect(page1.locator('.title')).toHaveText('Products');

      // User Context 2: problem_user completely isolated
      const context2 = await browser.newContext();
      const page2 = await context2.newPage();
      await page2.goto('https://www.saucedemo.com/');
      await page2.fill('[data-test="username"]', testUsers.users.problem.username);
      await page2.getByTestId('password').fill(getSaucePassword());
      await page2.getByRole('button', { name: 'Login' }).click();
      await expect(page2.locator('.title')).toHaveText('Products');

      // Verify actions in context 1 do not leak to context 2
      await page1.click('[data-test="add-to-cart-sauce-labs-backpack"]');
      await expect(page1.locator('[data-test="shopping-cart-badge"]')).toHaveText('1');
      await expect(page2.locator('[data-test="shopping-cart-badge"]')).toBeHidden();

      await context1.close();
      await context2.close();
    }
  );
});
