import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { APP_ROUTES } from '../constants/app-routes';

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessageContainer: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessageContainer = page.getByTestId('error');
  }

  /**
   * Navigates to the login screen.
   */
  async goto(): Promise<void> {
    await this.navigateTo(APP_ROUTES.LOGIN);
    await expect(this.loginButton).toBeVisible();
  }

  /**
   * Submits credentials into login form.
   */
  async login(username?: string, password?: string): Promise<void> {
    if (username !== undefined) {
      await this.usernameInput.fill(username);
    }
    if (password !== undefined) {
      await this.passwordInput.fill(password);
    }
    await this.loginButton.click();
  }

  /**
   * Asserts an error banner matches the expected message.
   */
  async expectErrorMessage(expectedMessage: string): Promise<void> {
    await expect(this.errorMessageContainer).toBeVisible();
    await expect(this.errorMessageContainer).toContainText(expectedMessage);
  }

  /**
   * Asserts the user is returned to the login view.
   */
  async expectLoginFormVisible(): Promise<void> {
    await expect(this.loginButton).toBeVisible();
    await expect(this.usernameInput).toBeVisible();
  }
}
