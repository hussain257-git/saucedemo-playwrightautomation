import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { CurrencyFormatter } from '../utils/currency-formatter';

export class CheckoutStepTwoPage extends BasePage {
  readonly summaryItems: Locator;
  readonly paymentInfoLabel: Locator;
  readonly shippingInfoLabel: Locator;
  readonly itemTotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.summaryItems = page.getByTestId('inventory-item');
    this.paymentInfoLabel = page.getByTestId('payment-info-value');
    this.shippingInfoLabel = page.getByTestId('shipping-info-value');
    this.itemTotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
  }

  /**
   * Retrieves subtotal, tax, and final total amounts as numbers.
   */
  async getPriceBreakdown(): Promise<{ itemTotal: number; tax: number; total: number }> {
    const itemTotalText = await this.itemTotalLabel.innerText();
    const taxText = await this.taxLabel.innerText();
    const totalText = await this.totalLabel.innerText();

    const itemTotal = CurrencyFormatter.extractNumber(itemTotalText);
    const tax = CurrencyFormatter.extractNumber(taxText);
    const total = CurrencyFormatter.extractNumber(totalText);

    return { itemTotal, tax, total };
  }

  /**
   * Verifies the mathematical relationship: ItemTotal + Tax === Total.
   */
  async verifyPriceCalculations(): Promise<void> {
    const { itemTotal, tax, total } = await this.getPriceBreakdown();
    const calculatedSum = parseFloat((itemTotal + tax).toFixed(2));
    expect(calculatedSum).toBeCloseTo(total, 2);
  }

  /**
   * Completes the order.
   */
  async finishCheckout(): Promise<void> {
    await this.finishButton.click();
  }
}
