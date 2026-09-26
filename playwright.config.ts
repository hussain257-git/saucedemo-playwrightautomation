import { defineConfig, devices } from '@playwright/test';
import os from 'node:os';
import { ENV } from './src/config/environment';

/**
 * Enterprise Playwright Configuration for Sauce Demo & Extended Automation
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  globalSetup: './tests/setup/global-setup.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  failOnFlakyTests: !!process.env.CI,
  workers: 4,
  timeout: ENV.TIMEOUTS.DEFAULT_TEST,
  expect: {
    timeout: ENV.TIMEOUTS.EXPECT,
  },

  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit.xml' }],
    [
      'allure-playwright',
      {
        resultsDir: 'allure-results',
        detail: true,
        environmentInfo: {
          node_version: process.version,
          os_platform: os.platform(),
          os_release: os.release(),
          os_arch: os.arch(),
          browser_project: process.env.BROWSER_PROJECT || 'local-default',
          test_environment: process.env.TEST_ENV || 'local',
        },
      },
    ],
  ],

  use: {
    baseURL: ENV.BASE_URL,
    headless: ENV.HEADLESS,
    viewport: ENV.VIEWPORT,
    /* SauceDemo uses data-test attributes natively */
    testIdAttribute: 'data-test',
    actionTimeout: ENV.TIMEOUTS.ACTION,
    navigationTimeout: ENV.TIMEOUTS.NAVIGATION,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    // 1. Global Setup Project for Authentication Session Generation
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },
    // 2. Desktop Browsers
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup'],
      testIgnore: ['**/public-demo/**', '**/api/**'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      dependencies: ['setup'],
      testIgnore: ['**/public-demo/**', '**/api/**'],
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      dependencies: ['setup'],
      testIgnore: ['**/public-demo/**', '**/api/**'],
    },
    // 3. Mobile Emulation
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 5'] },
      dependencies: ['setup'],
      testIgnore: ['**/public-demo/**', '**/api/**'],
    },
    {
      name: 'public-demo',
      testMatch: '**/public-demo/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'api',
      testMatch: '**/api/**/*.spec.ts',
    },
  ],
});
