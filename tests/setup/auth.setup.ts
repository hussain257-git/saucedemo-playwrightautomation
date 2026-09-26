import { test as setup } from '@playwright/test';
import { LoginPage } from '../../src/pages/login.page';
import { InventoryPage } from '../../src/pages/inventory.page';
import testUsers from '../../src/data/test-users.json';
import fs from 'fs';
import path from 'path';
import { getSaucePassword } from '../../src/config/environment';

const authDir = path.resolve(__dirname, '../../playwright/.auth');
export const STANDARD_USER_AUTH_FILE = path.join(authDir, 'standard-user.json');
export const PROBLEM_USER_AUTH_FILE = path.join(authDir, 'problem-user.json');

setup('Authenticate as Standard User and store session state', async ({ page, context }) => {
  // Ensure the auth directory exists
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.goto();
  await loginPage.login(testUsers.users.standard.username, getSaucePassword());
  await inventoryPage.expectPageTitle('Products');

  // Persist cookies and local storage state into file
  await context.storageState({ path: STANDARD_USER_AUTH_FILE });
});

setup('Authenticate as Problem User and store session state', async ({ page, context }) => {
  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  const loginPage = new LoginPage(page);
  const inventoryPage = new InventoryPage(page);

  await loginPage.goto();
  await loginPage.login(testUsers.users.problem.username, getSaucePassword());
  await inventoryPage.expectPageTitle('Products');

  await context.storageState({ path: PROBLEM_USER_AUTH_FILE });
});
