import { expect, test } from '@playwright/test';
import { BasePage } from '../../src/pages/base.page';

class TestPage extends BasePage {}

test('navigateTo waits for DOM content without waiting for load', async ({ page }) => {
  const testPage = new TestPage(page);
  let releaseSlowRequest: (() => void) | undefined;

  await page.route('**/slow.png', async (route) => {
    await new Promise<void>((resolve) => {
      releaseSlowRequest = () => {
        void route.fulfill({
          body: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lWQAAAAASUVORK5CYII=', 'base64'),
          contentType: 'image/png',
        }).then(resolve);
      };
    });
  });

  try {
    await page.route('**/delayed-load', (route) =>
      route.fulfill({
        body: '<!doctype html><title>Ready</title><img src="/slow.png">',
        contentType: 'text/html',
      }),
    );

    await testPage.navigateTo('/delayed-load');
    await expect(page).toHaveTitle('Ready');
    expect(page.url()).toContain('/delayed-load');
  } finally {
    releaseSlowRequest?.();
  }
});
