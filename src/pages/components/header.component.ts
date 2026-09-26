import { Page, Locator, expect } from '@playwright/test';

export class HeaderComponent {
  private readonly page: Page;
  readonly shoppingCartLink: Locator;
  readonly shoppingCartBadge: Locator;
  readonly menuButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.shoppingCartLink = page.getByTestId('shopping-cart-link');
    this.shoppingCartBadge = page.getByTestId('shopping-cart-badge');
    this.menuButton = page.getByRole('button', { name: 'Open Menu' });
  }

  /**
   * Opens the shopping cart view.
   */
  async openCart(): Promise<void> {
    await this.shoppingCartLink.click();
  }

  /**
   * Opens the sidebar navigation drawer.
   */
  async openMenu(): Promise<void> {
    await this.menuButton.click();
  }

  /**
   * Retrieves the current cart badge item count, returning 0 if empty.
   */
  async getCartCount(): Promise<number> {
    const isVisible = await this.shoppingCartBadge.isVisible();
    if (!isVisible) {
      return 0;
    }
    const badgeText = await this.shoppingCartBadge.innerText();
    return parseInt(badgeText, 10);
  }

  /**
   * Asserts the badge displays the exact expected number of items.
   */
  async expectCartCount(expectedCount: number): Promise<void> {
    if (expectedCount === 0) {
      await expect(this.shoppingCartBadge).toBeHidden();
    } else {
      await expect(this.shoppingCartBadge).toBeVisible();
      await expect(this.shoppingCartBadge).toHaveText(expectedCount.toString());
    }
  }
}
