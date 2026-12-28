import { fileURLToPath } from 'node:url';

import { defineConfig } from '@playwright/test';

import base from '../playwright.config';

export default defineConfig({
  ...base,
  testDir: '.',
  testMatch: '**/*.perf.ts',
  // Wall-clock frame timing on a shared runner: one noisy sample gets a second try.
  retries: 1,
  outputDir: fileURLToPath(new URL('../test-results', import.meta.url)),
  use: {
    ...base.use,
    serviceWorkers: 'block',
    launchOptions: {
      ...base.use?.launchOptions,
      executablePath: process.env.PERF_CHROMIUM_PATH,
    },
  },
  webServer: {
    command: 'npx vite preview --base /weeks_on_fire/ --host 127.0.0.1 --port 4173 --strictPort',
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    url: 'http://127.0.0.1:4173/weeks_on_fire/',
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
