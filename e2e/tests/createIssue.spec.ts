import { test, expect } from '@playwright/test';

test('create an issue and see it in the table', async ({ page }) => {
  await page.goto('/issues');

  await page.click('text=+ New Issue');
  await page.fill('[aria-label="Title"]', 'E2E Test Issue');
  await page.fill('[aria-label="Description"]', 'Created by Playwright');
  await page.selectOption('[aria-label="Severity"]', 'critical');
  await page.click('text=Create Issue');

  await expect(page.locator('text=E2E Test Issue')).toBeVisible();
  await expect(page.locator('text=Issue created')).toBeVisible();
});

test('resolve an issue and see the status change', async ({ page }) => {
  await page.goto('/issues');

  // Create first
  await page.click('text=+ New Issue');
  await page.fill('[aria-label="Title"]', 'Issue to Resolve');
  await page.fill('[aria-label="Description"]', 'Will be resolved');
  await page.click('text=Create Issue');

  await expect(page.locator('text=Issue to Resolve')).toBeVisible();

  // Resolve
  await page.locator('tr', { hasText: 'Issue to Resolve' }).locator('text=Resolve').click();

  // Status badge should update
  await expect(
    page.locator('tr', { hasText: 'Issue to Resolve' }).locator('text=Resolved'),
  ).toBeVisible();
});
