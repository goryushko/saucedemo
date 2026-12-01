import { defineConfig, devices } from '@playwright/test';
import { RESTFUL_BOOKER_BASE_URL } from './api/constants';

export default defineConfig({
  testDir: './tests',
  testIgnore: ['**/seed.spec.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'https://www.saucedemo.com',
    testIdAttribute: 'data-test',

    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      testMatch: '**/ui/**/*.spec.ts',
      use: { ...devices['Desktop Chrome'] },
    },

    {
      name: 'firefox',
      testMatch: '**/ui/**/*.spec.ts',
      use: { ...devices['Desktop Firefox'] },
    },

    {
      name: 'webkit',
      testMatch: '**/ui/**/*.spec.ts',
      use: { ...devices['Desktop Safari'] },
    },

    {
      name: 'restful-booker',
      testMatch: '**/api/**/*.spec.ts',
      use: { baseURL: RESTFUL_BOOKER_BASE_URL },
    },
  ],
});
