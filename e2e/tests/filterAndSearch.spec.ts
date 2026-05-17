import { test, expect } from '@playwright/test';

test.beforeEach(async ({ request }) => {
  // Seed some issues via API
  await request.post('http://localhost:3000/api/v1/issues', {
    data: { title: 'Consent form issue', description: 'Desc', severity: 'critical', status: 'open' },
  });
  await request.post('http://localhost:3000/api/v1/issues', {
    data: { title: 'Drug interaction issue', description: 'Desc', severity: 'minor', status: 'resolved' },
  });
});

test('search filters the issue list', async ({ page }) => {
  await page.goto('/issues');
  await page.fill('[aria-label="Search issues"]', 'consent');
  await expect(page.locator('text=Consent form issue')).toBeVisible();
  await expect(page.locator('text=Drug interaction issue')).not.toBeVisible();
});

test('status filter shows only matching issues', async ({ page }) => {
  await page.goto('/issues');
  await page.selectOption('[aria-label="Filter by status"]', 'resolved');
  await expect(page.locator('text=Drug interaction issue')).toBeVisible();
  await expect(page.locator('text=Consent form issue')).not.toBeVisible();
});

test('clear filters resets all filters', async ({ page }) => {
  await page.goto('/issues');
  await page.selectOption('[aria-label="Filter by status"]', 'open');
  await page.click('text=Clear filters');
  await expect(page.locator('text=Drug interaction issue')).toBeVisible();
  await expect(page.locator('text=Consent form issue')).toBeVisible();
});
