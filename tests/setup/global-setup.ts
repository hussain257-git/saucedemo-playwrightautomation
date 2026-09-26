import { rm } from 'node:fs/promises';
import path from 'node:path';

export default async function globalSetup(): Promise<void> {
  await rm(path.resolve(__dirname, '../../allure-results'), {
    recursive: true,
    force: true,
  });
}