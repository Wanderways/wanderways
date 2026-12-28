/* global fetch */
// Measures the built site on a simulated slow phone, and the slowest tests of the last CI run on main.
// `npm run measure` compares with docs/mesures.json, `npm run measure -- --save` replaces these figures.
import { execFile, execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath, URL } from 'node:url';
import { promisify, stripVTControlCharacters } from 'node:util';
import { chromium } from '@playwright/test';

const PORT = 4301;
const SITE = `http://127.0.0.1:${PORT}`;
const PAGES = ['/fr/', '/fr/cartes', '/fr/cartes/asie', '/fr/cartes/pays-du-monde-onu', '/fr/credits'];
/** The middle one of these loads is kept. */
const LOADS = 3;
/** Pages measured at the same time: more would slow each other down. */
const TOGETHER = 2;
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true };
const SLOW_NETWORK = { offline: false, latency: 150, downloadThroughput: 1_600_000 / 8, uploadThroughput: 750_000 / 8 };
const SLOW_PROCESSOR = { rate: 4 };
/** A page is ready after this time without a file received nor a larger element shown, in ms. On a slow processor, the site can stay silent for a while before it starts. */
const QUIET = 2000;
/** What each figure is, and the change worth a look: above both the share and the amount. */
const FIGURES = {
  weight: { label: 'weight (KB)', share: 0.03, amount: 10 },
  requests: { label: 'requests', share: 0, amount: 1 },
  first: { label: 'first display (ms)', share: 0.2, amount: 200 },
  display: { label: 'main display (ms)', share: 0.1, amount: 300 },
  shift: { label: 'layout shift', share: 0, amount: 0.02 }
};
const TESTS_SHOWN = 6;

const RECORDS = new URL('../../../docs/mesures.json', import.meta.url);
const BUILT = fileURLToPath(new URL('../dist/wanderways/index.html', import.meta.url));

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const middle = values => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];

/** One load of a page, without any cache. */
async function load(browser, address) {
  const context = await browser.newContext(PHONE);
  const page = await context.newPage();
  const devtools = await context.newCDPSession(page);
  let [weight, requests, lastFile] = [0, 0, 0];
  devtools.on('Network.loadingFinished', ({ encodedDataLength }) => { weight += encodedDataLength; requests++; lastFile = Date.now(); });
  await devtools.send('Network.enable');
  await devtools.send('Network.emulateNetworkConditions', SLOW_NETWORK);
  await devtools.send('Emulation.setCPUThrottlingRate', SLOW_PROCESSOR);
  await page.addInitScript(() => {
    const seen = { first: 0, display: 0, shift: 0, last: 0 };
    Object.assign(globalThis, { seen });
    const observe = (type, read) => new globalThis.PerformanceObserver(list => list.getEntries().forEach(read)).observe({ type, buffered: true });
    observe('largest-contentful-paint', ({ startTime }) => { seen.first ||= startTime; seen.display = startTime; seen.last = Date.now(); });
    observe('layout-shift', ({ value }) => { seen.shift += value; });
  });
  await page.goto(SITE + address, { waitUntil: 'networkidle' });
  let seen;
  do {
    await page.waitForTimeout(250);
    seen = await page.evaluate(() => globalThis.seen);
  } while (Date.now() - Math.max(lastFile, seen.last) < QUIET);
  const { first, display, shift } = seen;
  await context.close();
  return { weight: weight / 1000, requests, first, display, shift };
}

async function measurePages() {
  const server = spawn(process.execPath, [fileURLToPath(new URL('../e2e/serve.mjs', import.meta.url)), PORT, '--compress'], { stdio: 'inherit' });
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    for (let i = 0; i < 50 && !(await fetch(`${SITE}/fr/`).catch(() => undefined))?.ok; i++) await wait(100);
    // The loads of a page are spread over the whole run, in case the computer is busy for a moment.
    const queue = Array.from({ length: LOADS }, () => PAGES).flat();
    const loads = Object.fromEntries(PAGES.map(address => [address, []]));
    await Promise.all(Array.from({ length: TOGETHER }, async () => {
      for (let address = queue.shift(); address; address = queue.shift()) loads[address].push(await load(browser, address));
    }));
    return Object.fromEntries(PAGES.map(address => {
      const of = (figure, digits = 0) => +middle(loads[address].map(one => one[figure])).toFixed(digits);
      return [address, { weight: of('weight'), requests: of('requests'), first: of('first'), display: of('display'), shift: of('shift', 3) }];
    }));
  } finally {
    await browser.close();
    server.kill();
  }
}

/** The slowest tests of the last successful run on main, in seconds. Needs `gh`; without it, the pages are still measured. */
async function measureTests() {
  try {
    const gh = async (...args) => (await promisify(execFile)('gh', args, { maxBuffer: 1e9 })).stdout;
    const [{ databaseId }] = JSON.parse(await gh('run', 'list', '--branch', 'main', '--workflow', 'ci.yml', '--status', 'success', '--limit', '1', '--json', 'databaseId'));
    const log = stripVTControlCharacters(await gh('run', 'view', `${databaseId}`, '--log'));
    const tests = [...log.matchAll(/✓\s+(?:\d+ )?(\S+\.(?:spec|test)\.ts.*?) \(?([\d.]+)(ms|s|m)\)?\s*$/gm)]
      // A whole file, not a test
      .filter(([, name]) => !/\(\d+ tests?$|\(\d+ tests?\)$/.test(name))
      .map(([, name, duration, unit]) => [name, +(duration * { ms: 0.001, s: 1, m: 60 }[unit]).toFixed(1)]);
    return Object.fromEntries(tests.toSorted(([, a], [, b]) => b - a).slice(0, TESTS_SHOWN));
  } catch {
    console.log('The tests of the CI could not be read: is gh installed and signed in?');
    return undefined;
  }
}

/** A figure, with the former one if it changed enough to be looked at. */
function compared(value, former, { share, amount }) {
  if (former === undefined) return `${value}`;
  const change = value - former;
  const notable = Math.abs(change) >= amount && Math.abs(change) >= share * former;
  return notable ? `${value} (${change > 0 ? '▲' : '▼'} was ${former})` : `${value}`;
}

if (!existsSync(BUILT)) throw new Error('Build the site first: npm run build');
if (statSync(BUILT).mtimeMs < git('log', '-1', '--format=%ct', '--', 'apps/web/src', 'packages') * 1000) {
  console.log('The built site is older than the last change of the code: run npm run build first for exact figures.');
}
const former = existsSync(RECORDS) ? JSON.parse(readFileSync(RECORDS, 'utf8')) : { pages: {} };
const [pages, tests = former.tests] = await Promise.all([measurePages(), measureTests()]);

console.log(former.commit ? `Compared with ${former.commit}, on ${former.date}` : 'First measure');
console.table(Object.fromEntries(Object.entries(pages).map(([address, figures]) => [address, Object.fromEntries(
  Object.entries(FIGURES).map(([name, figure]) => [figure.label, compared(figures[name], former.pages[address]?.[name], figure)]))])));
console.log('Slowest tests of the last CI run on main, in seconds:');
for (const [name, duration] of Object.entries(tests ?? {})) {
  console.log(`  ${compared(duration, former.tests?.[name], { share: 0.3, amount: 2 })}  ${name}`);
}

if (process.argv.includes('--save')) {
  const record = { commit: git('rev-parse', '--short', 'HEAD'), date: new Date().toISOString().slice(0, 10), pages, tests };
  writeFileSync(RECORDS, `${JSON.stringify(record, null, 2)}\n`);
  console.log('Saved in docs/mesures.json');
}
