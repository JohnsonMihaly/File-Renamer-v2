import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

// E2E_NO_AUTH=1, E2E_TEST=1, LLM disabled via playwright.config.ts

test('case citation flow with inline review edit', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByLabel('Upload area')).toBeVisible();

  const tmpDir = path.join(process.cwd(), 'e2e', 'tmp');
  fs.mkdirSync(tmpDir, { recursive: true });
  const fixturePath = path.join(tmpDir, 'case_sample.txt');
  fs.writeFileSync(
    fixturePath,
    'Decided: September 5, 2001\nSmith v. Jones, 123 F.3d 456 (9th Cir. 2001)\n'
  );

  const fileChooserPromise = page.waitForEvent('filechooser');
  await page.getByText('Choose files').click();
  const fileChooser = await fileChooserPromise;
  await fileChooser.setFiles({ name: 'case_sample.txt', mimeType: 'text/plain', buffer: fs.readFileSync(fixturePath) });

  await expect(page).toHaveURL(/\/batch\//);

  await page.getByRole('button', { name: /Parse batch/i }).click();

  await page.getByRole('cell', { name: /2001-09-05/ }).waitFor({ state: 'visible' });
  await page.getByRole('cell', { name: /F\.3d/ }).waitFor({ state: 'visible' });

  // Edit inline
  await page.getByRole('button', { name: /Edit/i }).click();
  const dateInput = page.getByLabel('Decision date');
  await dateInput.fill('2001-09-06');
  const citeTextarea = page.getByLabel('Bluebook citation');
  await citeTextarea.fill('Smith v. Jones, 123 F.3d 456 (9th Cir. 2001)');
  await page.getByRole('button', { name: /Save/ }).click();

  await page.getByRole('cell', { name: /2001-09-06/ }).waitFor({ state: 'visible' });
});
