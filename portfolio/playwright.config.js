import { defineConfig } from '@playwright/test';

const url = 'http://127.0.0.1:5173';

export default defineConfig({
  testDir: './e2e',
  use: { baseURL: url, browserName: 'chromium', channel: 'chrome' },
  projects: [
    { name: 'desktop-chrome' },
    { name: 'mobile-chromium', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: { command: 'npm run dev -- --port 5173 --strictPort', url, reuseExistingServer: !process.env.CI },
});
