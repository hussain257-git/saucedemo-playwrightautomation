import { CustomerInformation } from '../types/user.types';

/**
 * Dynamic Test Data Factory / Builder
 * Generates randomized or parameterized test payloads for deterministic and stress testing.
 */
export class TestDataFactory {
  /**
   * Generates randomized customer shipping information.
   */
  static createCustomerInformation(overrides?: Partial<CustomerInformation>): CustomerInformation {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    return {
      firstName: `AutoFirst_${randomSuffix}`,
      lastName: `AutoLast_${randomSuffix}`,
      postalCode: `${Math.floor(10000 + Math.random() * 89999)}`,
      ...overrides,
    };
  }

  /**
   * Generates a unique user payload for API tests.
   */
  static createApiUserPayload(overrides?: Record<string, unknown>) {
    const randomId = Math.floor(1000 + Math.random() * 9000);
    return {
      name: `Test User ${randomId}`,
      username: `testuser_${randomId}`,
      email: `testuser_${randomId}@example.com`,
      role: 'QA Engineer',
      department: 'Quality Engineering',
      ...overrides,
    };
  }

  /**
   * Generates a sample product payload for API tests.
   */
  static createApiProductPayload(overrides?: Record<string, unknown>) {
    const randomId = Math.floor(100 + Math.random() * 900);
    return {
      title: `Automation Gadget ${randomId}`,
      price: parseFloat((10 + Math.random() * 90).toFixed(2)),
      description: 'Synthetic product generated for Playwright API testing.',
      category: 'electronics',
      ...overrides,
    };
  }
}
