/**
 * Utility for parsing currency strings into numbers for arithmetic assertions.
 */
export class CurrencyFormatter {
  /**
   * Converts a string like "$29.99" or "Item total: $29.99" into a float 29.99.
   */
  static extractNumber(priceString: string): number {
    const match = priceString.match(/\d+(\.\d+)?/);
    if (!match) {
      throw new Error(`Unable to extract monetary value from text: "${priceString}"`);
    }
    return parseFloat(match[0]);
  }

  /**
   * Formats a raw number to the SauceDemo standard display string "$XX.YY".
   */
  static formatToUSD(amount: number): string {
    return `$${amount.toFixed(2)}`;
  }
}
