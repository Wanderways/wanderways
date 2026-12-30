// The browser of the games and of the measures: Google Chrome where it is installed, otherwise the Chromium of Playwright.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import process from 'node:process';

/** Where Playwright looks for Google Chrome. */
const PLACES = {
  linux: ['/opt/google/chrome/chrome'],
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'],
  win32: ['LOCALAPPDATA', 'PROGRAMFILES', 'PROGRAMFILES(X86)'].map(name => process.env[name]).filter(Boolean)
    .map(folder => join(folder, 'Google', 'Chrome', 'Application', 'chrome.exe'))
};

/** The CI always asks for Google Chrome, so that it fails without it. */
const hasChrome = !!process.env.CI || (PLACES[process.platform] ?? []).some(place => existsSync(place));

export const CHROME = hasChrome ? { channel: 'chrome', name: 'Google Chrome' } : { channel: 'chromium', name: 'Chromium' };

// The workers of Playwright read this file again.
if (!process.env.TEST_WORKER_INDEX) console.log(`For the tests and measures in Chrome: ${CHROME.name}`);
