import { test, expect } from '../../src/fixtures/test-fixtures';
import { TEST_TAGS } from '../../src/constants/test-tags';
import path from 'path';

test.describe('Advanced UI Controls: Dialogs, Frames, File I/O & Mouse Actions', () => {
  const sandboxPath = path.resolve(__dirname, '../fixtures/advanced-controls.html');
  const sandboxUrl = `file:///${sandboxPath.replace(/\\/g, '/')}`;

  test.beforeEach(async ({ page }) => {
    await page.goto(sandboxUrl);
  });

  test(
    'TC-ADV-01: Handle JavaScript Native Alert, Confirm, and Prompt dialogs',
    { tag: [TEST_TAGS.ADVANCED_UI, TEST_TAGS.DIALOGS] },
    async ({ page }) => {
      // 1. Alert Dialog Handling
      page.once('dialog', async (dialog) => {
        expect(dialog.type()).toBe('alert');
        expect(dialog.message()).toBe('This is a native alert!');
        await dialog.accept();
      });
      await page.locator('#alert-btn').click();

      // 2. Confirm Dialog Handling (Accept)
      page.once('dialog', async (dialog) => {
        expect(dialog.type()).toBe('confirm');
        await dialog.accept();
      });
      await page.locator('#confirm-btn').click();
      await expect(page.locator('#dialog-result')).toHaveText('Confirmed');

      // 3. Confirm Dialog Handling (Dismiss)
      page.once('dialog', async (dialog) => {
        await dialog.dismiss();
      });
      await page.locator('#confirm-btn').click();
      await expect(page.locator('#dialog-result')).toHaveText('Cancelled');

      // 4. Prompt Dialog Handling
      page.once('dialog', async (dialog) => {
        expect(dialog.type()).toBe('prompt');
        await dialog.accept('Playwright Architect');
      });
      await page.locator('#prompt-btn').click();
      await expect(page.locator('#dialog-result')).toHaveText('Playwright Architect');
    }
  );

  test(
    'TC-ADV-02: Frame handling with frameLocator()',
    { tag: [TEST_TAGS.ADVANCED_UI, TEST_TAGS.FRAMES] },
    async ({ page }) => {
      const frame = page.frameLocator('#test-iframe');
      const frameInput = frame.locator('#frame-input');
      const frameSubmitBtn = frame.locator('#frame-submit');
      const frameStatus = frame.locator('#frame-status');

      await expect(frameStatus).toHaveText('Ready');
      await frameInput.fill('Testing inside iframe');
      await frameSubmitBtn.click();
      await expect(frameStatus).toHaveText('Submitted inside frame');
    }
  );

  test(
    'TC-ADV-03: Checkboxes, Radio buttons and Select dropdowns',
    { tag: [TEST_TAGS.ADVANCED_UI] },
    async ({ page }) => {
      const checkbox = page.getByLabel('Enable Feature Flag');
      const adminRadio = page.getByLabel('Admin Role');
      const userRadio = page.getByLabel('User Role');
      const countrySelect = page.getByLabel('Choose Country');

      // Checkbox assertions and actions
      await expect(checkbox).not.toBeChecked();
      await checkbox.check();
      await expect(checkbox).toBeChecked();
      await checkbox.uncheck();
      await expect(checkbox).not.toBeChecked();

      // Radio button transitions
      await expect(userRadio).toBeChecked();
      await adminRadio.check();
      await expect(adminRadio).toBeChecked();
      await expect(userRadio).not.toBeChecked();

      // Dropdown selection
      await countrySelect.selectOption('de');
      await expect(countrySelect).toHaveValue('de');
    }
  );

  test(
    'TC-ADV-04: File upload via setInputFiles() and Download via waitForEvent("download")',
    { tag: [TEST_TAGS.ADVANCED_UI, TEST_TAGS.FILES] },
    async ({ page }) => {
      // 1. File Upload
      const fileInput = page.getByLabel('Upload Document');
      await fileInput.setInputFiles({
        name: 'sample-upload.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('Sample content for upload test'),
      });
      await expect(page.locator('#upload-status')).toHaveText('sample-upload.txt');

      // 2. File Download
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.locator('#download-link').click(),
      ]);

      const downloadPath = await download.path();
      expect(downloadPath).toBeTruthy();
      expect(download.suggestedFilename()).toBe('test-download.txt');

    }
  );

  test(
    'TC-ADV-05: Mouse actions: Hover and Drag-and-Drop',
    { tag: [TEST_TAGS.ADVANCED_UI] },
    async ({ page }) => {
      // Hover test
      const hoverBtn = page.locator('#hover-btn');
      const hoverMessage = page.locator('#hover-message');
      await expect(hoverMessage).toBeHidden();
      await hoverBtn.hover();
      await expect(hoverMessage).toBeVisible();

      // Drag and Drop test
      const source = page.locator('#drag-source');
      const target = page.locator('#dropzone');
      await source.dragTo(target);
      await expect(target).toHaveText('Dropped Successfully!');
    }
  );

  test(
    'TC-ADV-06: Dynamic async element loading and auto-waiting',
    { tag: [TEST_TAGS.ADVANCED_UI] },
    async ({ page }) => {
      const startBtn = page.locator('#start-async-btn');
      const asyncContent = page.locator('#async-loaded-content');

      await expect(asyncContent).toBeHidden();
      await startBtn.click();
      // Auto-waiting web-first assertion handles 500ms delay without hardcoded sleep
      await expect(asyncContent).toBeVisible();
      await expect(asyncContent).toHaveText('Async Data Ready');
    }
  );
});
