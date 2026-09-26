import { Page, Locator, expect } from '@playwright/test';

export class MenuComponent {
  private readonly page: Page;
  readonly menuWrap: Locator;
  readonly allItemsLink: Locator;
  readonly aboutLink: Locator;
  readonly logoutLink: Locator;
  readonly resetAppStateLink: Locator;
  readonly closeMenuButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.menuWrap = page.locator('.bm-menu-wrap');
    this.allItemsLink = page.getByTestId('inventory-sidebar-link');
    this.aboutLink = page.getByTestId('about-sidebar-link');
    this.logoutLink = page.getByTestId('logout-sidebar-link');
    this.resetAppStateLink = page.getByTestId('reset-sidebar-link');
    this.closeMenuButton = page.getByRole('button', { name: 'Close Menu' });
  }

  /**
   * Clicks the Logout sidebar link.
   */
  async clickLogout(): Promise<void> {
    await expect(this.menuWrap).toBeVisible();
    await this.logoutLink.click();
  }

  /**
   * Resets app storage state via the sidebar menu.
   */
  async resetAppState(): Promise<void> {
    await expect(this.menuWrap).toBeVisible();
    await this.resetAppStateLink.click();
  }

  /**
   * Closes the sidebar drawer.
   */
  async closeMenu(): Promise<void> {
    await this.closeMenuButton.click();
    await expect(this.menuWrap).toBeHidden();
  }
}
