import { test, expect } from '@playwright/test';
import path from 'path';

test('CSV import inserts issues and shows success toast', async ({ page }) => {
  await page.goto('/issues');

  const fileInput = page.locator('#csv-upload');
  await fileInput.setInputFiles(path.join(__dirname, '../fixtures/issues.csv'));

  await expect(page.locator('text=Imported 4 issues')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('text=Consent form missing')).toBeVisible();
});

test('CSV import with bad rows shows partial success and errors', async ({ page }) => {
  await page.goto('/issues');

  const fileInput = page.locator('#csv-upload');
  await fileInput.setInputFiles(path.join(__dirname, '../fixtures/badRows.csv'));

  await expect(page.locator('text=Imported 4 issues')).toBeVisible({ timeout: 10000 });
  await expect(page.locator('text=2 errors')).toBeVisible();
});
