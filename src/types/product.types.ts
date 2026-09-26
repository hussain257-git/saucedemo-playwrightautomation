export interface InventoryProduct {
  name: string;
  description?: string;
  price: number;
  priceFormatted: string;
}

export type SortOrder = 'az' | 'za' | 'lohi' | 'hilo';
