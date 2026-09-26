import { test, expect } from '../../src/fixtures/test-fixtures';
import { TEST_TAGS } from '../../src/constants/test-tags';
import testUsers from '../../src/data/test-users.json';
import productsData from '../../src/data/products-data.json';
import { getSaucePassword } from '../../src/config/environment';

test.describe('Network Interception, Mocking & Traffic Manipulation', () => {
  test(
    'TC-NET-01: Block image assets via route.abort() and ensure page remains functional',
    { tag: [TEST_TAGS.NETWORK, TEST_TAGS.REGRESSION] },
    async ({ page, loginPage, inventoryPage }) => {
      let abortedImagesCount = 0;

      // Intercept and abort all image requests
      await page.route(/\.(png|jpg|jpeg|svg|webp)(\?.*)?$/, (route) => {
        abortedImagesCount++;
        return route.abort();
      });

      await loginPage.goto();
      await loginPage.login(testUsers.users.standard.username, getSaucePassword());
      await inventoryPage.expectPageTitle('Products');

      // Ensure that images were intercepted and aborted
      expect(abortedImagesCount).toBeGreaterThan(0);

      // Verify core functionality remains completely operational despite blocked images
      await inventoryPage.addItemToCart(productsData.backpack.name);
      await inventoryPage.header.expectCartCount(1);
    }
  );

  test(
    'TC-NET-02: Intercept and fulfill route with custom mock response data',
    { tag: [TEST_TAGS.NETWORK, TEST_TAGS.REGRESSION] },
    async ({ page }) => {
      // Mock an external service or internal API route
      await page.route('**/api/v1/custom-feature', (route) => {
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({
            featureFlag: true,
            message: 'Architectural Mock Active',
          }),
        });
      });

      await page.goto('about:blank');

      // Execute in browser context and verify response
      const response = await page.evaluate(async () => {
        const res = await fetch('https://mock-api.example/api/v1/custom-feature');
        return await res.json();
      });

      expect(response.featureFlag).toBe(true);
      expect(response.message).toBe('Architectural Mock Active');
    }
  );

  test(
    'TC-NET-03: Simulate network failure / connection reset',
    { tag: [TEST_TAGS.NETWORK, TEST_TAGS.REGRESSION] },
    async ({ page }) => {
      await page.route('**/failing-endpoint', (route) => {
        route.abort('connectionreset');
      });

      await page.goto('about:blank');

      // Browser attempt to fetch failing-endpoint will trigger a NetworkError
      const requestFailed = await page.evaluate(() =>
        fetch('https://mock-api.example/failing-endpoint').then(
          () => false,
          () => true
        )
      );

      expect(requestFailed).toBe(true);
    }
  );

  test(
    'TC-NET-05: Modify a live API response before the page receives it',
    { tag: [TEST_TAGS.NETWORK, TEST_TAGS.REGRESSION] },
    async ({ page, request }) => {
      const upstreamResponse = await request.get('https://jsonplaceholder.typicode.com/posts/1');
      expect(upstreamResponse.ok()).toBeTruthy();
      const upstreamPost = await upstreamResponse.json();

      await page.route('https://mock-api.example/posts/1', async (route) => {
        await route.fulfill({
          status: upstreamResponse.status(),
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ ...upstreamPost, title: 'Modified by Playwright route' }),
        });
      });

      await page.goto('about:blank');
      const post = await page.evaluate(async () => {
        const response = await fetch('https://mock-api.example/posts/1');
        return response.json();
      });

      expect(post.title).toBe('Modified by Playwright route');
    }
  );

  test(
    'TC-NET-04: Wait for specific network response using page.waitForResponse()',
    { tag: [TEST_TAGS.NETWORK, TEST_TAGS.SMOKE] },
    async ({ page }) => {
      const mockUrl = 'https://mock-api.example/network-check';
      await page.route(mockUrl, (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ ready: true }),
        })
      );
      await page.goto('about:blank');

      const [request, response, payload] = await Promise.all([
        page.waitForRequest((request) => request.url() === mockUrl),
        page.waitForResponse((response) => response.url() === mockUrl),
        page.evaluate(async (url) => {
          const result = await fetch(url);
          return result.json();
        }, mockUrl),
      ]);

      expect(request.method()).toBe('GET');
      expect(response.status()).toBe(200);
      expect(payload.ready).toBe(true);
    }
  );
});
