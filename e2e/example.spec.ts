import { test, expect } from '@playwright/test';

test('landing page has upload UI', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByLabel('Upload area')).toBeVisible();
});
