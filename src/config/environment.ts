import dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env located at the project root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export const ENV = {
  BASE_URL: process.env.BASE_URL || 'https://www.saucedemo.com',
  SAUCE_PASSWORD: process.env.SAUCE_PASSWORD,
  HEADLESS: process.env.HEADLESS !== 'false',
  VIEWPORT: {
    width: Number(process.env.VIEWPORT_WIDTH) || 1920,
    height: Number(process.env.VIEWPORT_HEIGHT) || 1080,
  },
  TIMEOUTS: {
    ACTION: Number(process.env.ACTION_TIMEOUT) || 15000,
    NAVIGATION: Number(process.env.NAVIGATION_TIMEOUT) || 30000,
    DEFAULT_TEST: Number(process.env.DEFAULT_TIMEOUT) || 60000,
    EXPECT: Number(process.env.EXPECT_TIMEOUT) || 10000,
  },
};

export function getSaucePassword(): string {
  if (!ENV.SAUCE_PASSWORD) {
    throw new Error('SAUCE_PASSWORD is required. Set it in .env or the CI secret.');
  }
  return ENV.SAUCE_PASSWORD;
}
