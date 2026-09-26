import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { HeaderComponent } from './components/header.component';

export class CartPage extends BasePage {
  readonly header: HeaderComponent;
  readonly cartItems: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.cartItems = page.getByTestId('inventory-item');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
    this.checkoutButton = page.getByTestId('checkout');
  }

  /**
   * Locates a cart item row by product name.
   */
  getCartItemByName(productName: string): Locator {
    return this.cartItems.filter({
      has: this.page.getByTestId('inventory-item-name').filter({ hasText: productName }),
    });
  }

  /**
   * Removes an item while in the cart screen.
   */
  async removeItem(productName: string): Promise<void> {
    const itemRow = this.getCartItemByName(productName);
    const removeButton = itemRow.getByRole('button', { name: 'Remove', exact: true });
    await removeButton.click();
  }

  /**
   * Returns all item names currently in the cart.
   */
  async getCartItemNames(): Promise<string[]> {
    return await this.page.getByTestId('inventory-item-name').allInnerTexts();
  }

  /**
   * Clicks continue shopping to return to products.
   */
  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  /**
   * Proceeds to checkout step one.
   */
  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  /**
   * Asserts an item exists in the cart.
   */
  async expectItemInCart(productName: string): Promise<void> {
    const item = this.getCartItemByName(productName);
    await expect(item).toBeVisible();
  }

  /**
   * Asserts an item is removed from the cart.
   */
  async expectItemNotInCart(productName: string): Promise<void> {
    const item = this.getCartItemByName(productName);
    await expect(item).toBeHidden();
  }
}
