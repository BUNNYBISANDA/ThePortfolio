import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  fullyParallel: true,
  workers: 4,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:3200', viewport: { width: 1440, height: 900 },
    // the intro has its own tests; everything else starts on the site
    storageState: { cookies: [], origins: [{ origin: 'http://localhost:3200', localStorage: [{ name: 'bun-intro', value: 'off' }] }] },
  },
  webServer: { command: 'npm run build && npx next start -p 3200', url: 'http://localhost:3200', reuseExistingServer: !process.env.CI, timeout: 240_000 },
});
