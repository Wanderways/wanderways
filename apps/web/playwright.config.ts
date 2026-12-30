import { defineConfig } from '@playwright/test';
import { CHROME } from './e2e/chrome.mjs';

const PORT = 4300;

// Each worker reads this file again.
if (!process.env['TEST_WORKER_INDEX']) console.log(`The project "chrome" plays in ${CHROME.name}.`);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 3,
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure'
  },
  webServer: {
    command: `node e2e/serve.mjs ${PORT}`,
    url: `http://127.0.0.1:${PORT}/fr/`,
    reuseExistingServer: false
  },
  projects: [
    { name: 'chrome', use: { channel: CHROME.channel } },
    // The engine of Safari, for a few tests only. Playwright has no version of it for every Linux: the CI runs it.
    { name: 'webkit', use: { browserName: 'webkit' }, grep: /@webkit/, outputDir: './test-results/webkit' }
  ]
});
