import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e',
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    timeout: 120_000,
    reuseExistingServer: !process.env.CI,
    env: {
      E2E_NO_AUTH: '1',
      E2E_TEST: '1',
      LLM_DISABLE: '1',
      DATA_DIR: '.data-e2e',
      NEXTAUTH_URL: 'http://localhost:3000',
    },
  },
  use: {
    baseURL: 'http://localhost:3000',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
