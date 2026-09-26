import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { CustomerInformation } from '../types/user.types';

export class CheckoutStepOnePage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly errorMessageContainer: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.cancelButton = page.getByTestId('cancel');
    this.errorMessageContainer = page.getByTestId('error');
  }

  /**
   * Fills in personal shipping information and continues.
   */
  async fillCustomerInformation(customer: Partial<CustomerInformation>): Promise<void> {
    if (customer.firstName !== undefined) {
      await this.firstNameInput.fill(customer.firstName);
    }
    if (customer.lastName !== undefined) {
      await this.lastNameInput.fill(customer.lastName);
    }
    if (customer.postalCode !== undefined) {
      await this.postalCodeInput.fill(customer.postalCode);
    }
    await this.continueButton.click();
  }

  /**
   * Asserts customer form error banner.
   */
  async expectErrorMessage(expectedMessage: string): Promise<void> {
    await expect(this.errorMessageContainer).toBeVisible();
    await expect(this.errorMessageContainer).toContainText(expectedMessage);
  }
}
