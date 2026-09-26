import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { HeaderComponent } from './components/header.component';
import { MenuComponent } from './components/menu.component';
import { SortOrder, InventoryProduct } from '../types/product.types';
import { CurrencyFormatter } from '../utils/currency-formatter';

export class InventoryPage extends BasePage {
  readonly header: HeaderComponent;
  readonly menu: MenuComponent;
  readonly sortDropdown: Locator;
  readonly inventoryItems: Locator;

  constructor(page: Page) {
    super(page);
    this.header = new HeaderComponent(page);
    this.menu = new MenuComponent(page);
    this.sortDropdown = page.getByTestId('product-sort-container');
    this.inventoryItems = page.getByTestId('inventory-item');
  }

  /**
   * Selects a sorting option: 'az' | 'za' | 'lohi' | 'hilo'
   */
  async selectSortOption(sortOrder: SortOrder): Promise<void> {
    await this.sortDropdown.selectOption(sortOrder);
  }

  /**
   * Locates a single inventory item card by its product name.
   */
  getItemCardByName(productName: string): Locator {
    return this.inventoryItems.filter({
      has: this.page.getByTestId('inventory-item-name').filter({ hasText: productName }),
    });
  }

  /**
   * Adds an item to the shopping cart by exact product name.
   */
  async addItemToCart(productName: string): Promise<void> {
    const itemCard = this.getItemCardByName(productName);
    const addToCartButton = itemCard.getByRole('button', { name: 'Add to cart', exact: true });
    await expect(addToCartButton).toBeVisible();
    await addToCartButton.click();
  }

  /**
   * Removes an item from the shopping cart directly from the inventory list.
   */
  async removeItemFromCart(productName: string): Promise<void> {
    const itemCard = this.getItemCardByName(productName);
    const removeButton = itemCard.getByRole('button', { name: 'Remove', exact: true });
    await expect(removeButton).toBeVisible();
    await removeButton.click();
  }

  /**
   * Clicks on an item's title link to open the product details page.
   */
  async openItemDetails(productName: string): Promise<void> {
    const itemCard = this.getItemCardByName(productName);
    await itemCard.getByTestId('inventory-item-name').click();
  }

  /**
   * Extracts an array of product names in their current display order.
   */
  async getAllProductNames(): Promise<string[]> {
    return await this.page.getByTestId('inventory-item-name').allInnerTexts();
  }

  /**
   * Extracts an array of product prices as numeric values in their current display order.
   */
  async getAllProductPrices(): Promise<number[]> {
    const rawPrices = await this.page.getByTestId('inventory-item-price').allInnerTexts();
    return rawPrices.map((price) => CurrencyFormatter.extractNumber(price));
  }

  /**
   * Returns the count of displayed product cards.
   */
  async getProductCount(): Promise<number> {
    return await this.inventoryItems.count();
  }

  /**
   * Extracts structured product data for a specific card.
   */
  async getProductDetails(productName: string): Promise<InventoryProduct> {
    const itemCard = this.getItemCardByName(productName);
    const name = await itemCard.getByTestId('inventory-item-name').innerText();
    const description = await itemCard.getByTestId('inventory-item-desc').innerText();
    const priceFormatted = await itemCard.getByTestId('inventory-item-price').innerText();
    const price = CurrencyFormatter.extractNumber(priceFormatted);

    return { name, description, price, priceFormatted };
  }
}
