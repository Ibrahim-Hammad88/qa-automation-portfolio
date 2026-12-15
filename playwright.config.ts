import { defineConfig } from '@playwright/test';

// Set CHROME_PATH to use a locally installed Chrome instead of Playwright's bundled browser.
const executablePath = process.env.CHROME_PATH || undefined;

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:3100',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    launchOptions: { executablePath, args: ['--no-sandbox'] },
  },
  webServer: {
    command: 'node app/server.js',
    url: 'http://localhost:3100',
    reuseExistingServer: !process.env.CI,
  },
});
