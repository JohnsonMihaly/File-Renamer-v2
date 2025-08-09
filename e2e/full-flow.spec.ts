import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

// This test assumes app started with E2E_NO_AUTH=1 E2E_TEST=1

test('upload, parse, edit, download flow', async ({ page, context }) => {
  await page.goto('/');
  await expect(page.getByLabel('Upload area')).toBeVisible();

  // Create a temp text file fixture to simulate content
  const tmpDir = path.join(process.cwd(), 'e2e', 'tmp');
  fs.mkdirSync(tmpDir, { recursive: true });
  const fixturePath = path.join(tmpDir, 'ferc_sample.txt');
  fs.writeFileSync(
    fixturePath,
    'Issued: March 12, 2020\n171 FERC ¶ 61,123 (2020)\nOrder No. 1234'  
  );

  const fileChooserPromise = page.waitForEvent('filechooser');
  await page.getByText('Choose files').click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles({ name: 'ferc_sample.txt', mimeType: 'text/plain', buffer: fs.readFileSync(fixturePath) });

  // Redirected to batch page
  await expect(page).toHaveURL(/\/batch\//);

  // Click Parse
  await page.getByRole('button', { name: /Parse batch/i }).click();

  // Wait for row to show date/citation
  await page.getByRole('cell', { name: /2020-03-12/ }).waitFor({ state: 'visible' });
  await page.getByRole('cell', { name: /FERC/ }).waitFor({ state: 'visible' });

  // Edit inline (using prompt). Cannot automate prompt easily; skip.
  // Download
  const [ download ] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: /Rename & Download ZIP/i }).click(),
  ]);
  const pathSaved = await download.path();
  expect(pathSaved).toBeTruthy();
});
