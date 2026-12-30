/* global fetch */
// Measures the built site on a simulated slow phone, and the slowest tests of the last CI run on main.
// `npm run measure` compares with docs/mesures.json, `npm run measure -- --save` replaces these figures.
import { execFile, execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism, cpus, loadavg } from 'node:os';
import { setTimeout as wait } from 'node:timers/promises';
import { fileURLToPath, URL } from 'node:url';
import { promisify, stripVTControlCharacters } from 'node:util';
import { chromium } from '@playwright/test';
import { CHROME } from '../e2e/chrome.mjs';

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
/** Once the site has started, a page is ready after this time without a file received nor a larger element shown, in ms. */
const QUIET = 2000;
const LONGEST_LOAD = 30_000;
/** What each figure is, and the change worth a look: above both the share and the amount. */
const FIGURES = {
  weight: { label: 'weight (KB)', share: 0.03, amount: 10 },
  requests: { label: 'requests', share: 0, amount: 1 },
  first: { label: 'first display (ms)', isTime: true, share: 0.2, amount: 200 },
  display: { label: 'main display (ms)', isTime: true, share: 0.1, amount: 300 },
  shift: { label: 'layout shift', share: 0, amount: 0.02 }
};
/** The games played in Chrome are much longer than the files of unit tests: each kind has its own places. */
const SLOWEST = { games: 5, files: 3 };
/** Work already waiting for the processor above which the times are not reliable. */
const BUSY = availableParallelism() / 2;
/** The times of a computer say nothing about those of another one. */
const PROCESSOR = `${cpus()[0]?.model.trim() ?? 'unknown'}, ${availableParallelism()} threads`;

const RECORDS = new URL('../../../docs/mesures.json', import.meta.url);
const BUILT = fileURLToPath(new URL('../dist/wanderways/index.html', import.meta.url));

const git = (...args) => execFileSync('/usr/bin/git', args, { encoding: 'utf8' }).trim();
const middle = values => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)];

/** One load of a page, without any cache. */
async function load(browser, address) {
  const context = await browser.newContext(PHONE);
  const page = await context.newPage();
  const devtools = await context.newCDPSession(page);
  let [weight, requests, lastFile] = [0, 0, 0];
  // The images written in the page are announced like files, but nothing is requested for them.
  const written = new Set();
  devtools.on('Network.requestWillBeSent', ({ requestId, request }) => { if (request.url.startsWith('data:')) written.add(requestId); });
  devtools.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
    if (written.has(requestId)) return;
    weight += encodedDataLength;
    requests++;
    lastFile = Date.now();
  });
  await devtools.send('Network.enable');
  await devtools.send('Network.emulateNetworkConditions', SLOW_NETWORK);
  await devtools.send('Emulation.setCPUThrottlingRate', SLOW_PROCESSOR);
  await page.addInitScript(() => {
    const seen = { first: 0, display: 0, shift: 0, last: 0, started: false };
    Object.assign(globalThis, { seen });
    // The site replaces the page generated in advance when it starts.
    new globalThis.MutationObserver(changes => {
      seen.started ||= changes.some(({ target, removedNodes }) => target.nodeName === 'APP-ROOT' && removedNodes.length > 0);
    }).observe(globalThis.document, { childList: true, subtree: true });
    const observe = (type, read) => new globalThis.PerformanceObserver(list => { for (const entry of list.getEntries()) read(entry); }).observe({ type, buffered: true });
    observe('largest-contentful-paint', ({ startTime }) => { seen.first ||= startTime; seen.display = startTime; seen.last = Date.now(); });
    observe('layout-shift', ({ value }) => { seen.shift += value; });
  });
  await page.goto(SITE + address, { waitUntil: 'networkidle' });
  const start = Date.now();
  let seen;
  do {
    await page.waitForTimeout(250);
    seen = await page.evaluate(() => globalThis.seen);
    if (Date.now() - start > LONGEST_LOAD) throw new Error(`${address} never becomes quiet`);
  } while (!seen.started || Date.now() - Math.max(lastFile, seen.last) < QUIET);
  const { first, display, shift } = seen;
  await context.close();
  return { weight: weight / 1000, requests, first, display, shift };
}

/** Fails if the port is taken: another server could give the files of a former build. */
async function serverReady(server) {
  for (let i = 0; i < 50; i++) {
    await wait(100);
    if (server.exitCode !== null) throw new Error(`The site could not be served: is port ${PORT} taken?`);
    // The server leaves at once if the port is taken, so an answer in the first moments may come from another one.
    if (i >= 5 && (await fetch(`${SITE}/fr/`).catch(() => undefined))?.ok) return;
  }
  throw new Error('The site did not answer');
}

async function measurePages() {
  const server = spawn(process.execPath, [fileURLToPath(new URL('../e2e/serve.mjs', import.meta.url)), PORT, '--compress'], { stdio: 'inherit' });
  const stop = () => server.kill();
  process.once('exit', stop);
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => process.exit(1));
  let browser;
  try {
    await serverReady(server);
    browser = await chromium.launch({ channel: CHROME.channel });
    // The loads of a page are spread over the whole run, in case the computer is busy for a moment.
    const queue = Array.from({ length: LOADS }, () => PAGES).flat();
    const loads = Object.fromEntries(PAGES.map(address => [address, []]));
    await Promise.all(Array.from({ length: TOGETHER }, async () => {
      for (let address = queue.shift(); address; address = queue.shift()) loads[address].push(await load(browser, address));
    }));
    if (server.exitCode !== null) throw new Error('The server stopped during the measure');
    return Object.fromEntries(PAGES.map(address => {
      const of = (figure, digits = 0) => +middle(loads[address].map(one => one[figure])).toFixed(digits);
      return [address, { weight: of('weight'), requests: of('requests'), first: of('first'), display: of('display'), shift: of('shift', 3) }];
    }));
  } finally {
    await browser?.close();
    stop();
  }
}

/** The slowest tests of the last successful run on main, in seconds. Needs `gh`; without it, the pages are still measured. */
async function measureTests() {
  try {
    const gh = async (...args) => (await promisify(execFile)('gh', args, { maxBuffer: 1e9 })).stdout;
    const [{ databaseId }] = JSON.parse(await gh('run', 'list', '--branch', 'main', '--workflow', 'ci.yml', '--status', 'success', '--limit', '1', '--json', 'databaseId'));
    // Recent versions of gh write the escape character of the colors as `^[`.
    const log = stripVTControlCharacters((await gh('run', 'view', `${databaseId}`, '--log')).replaceAll('^[', '\u001B'));
    const tests = [...log.matchAll(/✓\s+(?:\d+ )?(?:wanderways \(chromium\)\s+|\[chrome\] › )?(\S+\.(?:spec|test)\.ts.*?) \(?([\d.]+)(ms|s|m)\)?\s*$/gm)].map(([, name, duration, unit]) => ({
      isFile: / \(\d+ tests?.*\)$/.test(name),
      // Without the line, which moves, nor the tag, nor the number of tests
      name: name.replace(/:\d+:\d+/, '').replace(/ @webkit$/, '').replace(/ \(\d+ tests?.*\)$/, ''),
      duration: +(duration * { ms: 0.001, s: 1, m: 60 }[unit]).toFixed(1)
    })).toSorted((a, b) => b.duration - a.duration);
    const slowest = [...tests.filter(({ isFile }) => !isFile).slice(0, SLOWEST.games), ...tests.filter(({ isFile }) => isFile).slice(0, SLOWEST.files)];
    return Object.fromEntries(slowest.map(({ name, duration }) => [name, duration]));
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
const busy = loadavg()[0] > BUSY;
if (busy) console.log(`The computer is busy (load ${loadavg()[0].toFixed(1)}): the times cannot be trusted, and a few requests may be missing.`);
const former = existsSync(RECORDS) ? JSON.parse(readFileSync(RECORDS, 'utf8')) : { pages: {} };
const [pages, tests = former.tests] = await Promise.all([measurePages(), measureTests()]);

const isSameComputer = !former.commit || former.processor === PROCESSOR;
// The measures without a browser were all made in Google Chrome.
const formerBrowser = former.browser ?? 'Google Chrome';
const isSameBrowser = !former.commit || formerBrowser === CHROME.name;
console.log(`Measured in ${CHROME.name}.`);
if (!isSameBrowser) console.log(`The former figures were measured in ${formerBrowser}: the times are not compared.`);
if (!isSameComputer) {
  console.log(`These figures come from another computer: ${former.processor ?? 'unknown'}. This one: ${PROCESSOR}.`);
  console.log('The times are not compared. To judge a change, measure both versions of the site on this computer.');
}
console.log(former.commit ? `Compared with ${former.commit}, on ${former.date}` : 'First measure');
console.table(Object.fromEntries(Object.entries(pages).map(([address, figures]) => [address, Object.fromEntries(
  Object.entries(FIGURES).map(([name, figure]) => [figure.label, compared(figures[name], figure.isTime && !(isSameComputer && isSameBrowser) ? undefined : former.pages[address]?.[name], figure)]))])));
console.log('Slowest games in Chrome, then slowest files of unit tests, in the last CI run on main, in seconds:');
for (const [name, duration] of Object.entries(tests ?? {})) {
  const isNew = former.tests && !(name in former.tests);
  console.log(`  ${compared(duration, former.tests?.[name], { share: 0.5, amount: 3 })}  ${name}${isNew ? ' (not in the former list)' : ''}`);
}

if (process.argv.includes('--save') && busy) {
  console.log('Not saved: run it again when the computer is at rest.');
  process.exitCode = 1;
} else if (process.argv.includes('--save')) {
  const record = { commit: git('rev-parse', '--short', 'HEAD'), date: new Date().toISOString().slice(0, 10), processor: PROCESSOR, browser: CHROME.name, pages, tests };
  writeFileSync(RECORDS, `${JSON.stringify(record, null, 2)}\n`);
  console.log('Saved in docs/mesures.json');
}
