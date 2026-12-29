import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 2,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4802',
    channel: process.env.CI ? undefined : 'chrome',
    trace: 'retain-on-failure',
  },
  // Run `npm run build` first: the tests check the finished site.
  webServer: { command: 'node tests/serve.mjs', url: 'http://127.0.0.1:4802' },
});
