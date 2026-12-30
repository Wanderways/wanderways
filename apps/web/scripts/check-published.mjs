/* global AbortSignal, fetch */
// Checks that a published site answers, with the files that were just built: `node check-published.mjs <folder of the site> <address>`.
import { Buffer } from 'node:buffer';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { URL } from 'node:url';

const [site, address] = process.argv.slice(2);
if (!address || !existsSync(join(site, 'fr/index.html'))) throw new Error('Usage: node check-published.mjs <folder of the site> <address>');

/** A page of each kind, by the file it comes from. */
const PAGES = {
  '/': 'index.html',
  '/en/': 'en/index.html',
  '/fr/': 'fr/index.html',
  '/fr/cartes': 'fr/cartes.html',
  '/fr/cartes/asie': 'fr/cartes/asie.html',
  '/fr/cartes/pays-du-monde-onu': 'fr/cartes/pays-du-monde-onu.html',
  '/fr/credits': 'fr/credits.html'
};
const DATA = ['assets/geo-data/fr/maps.json', 'assets/geo-data/outlines/asia-un.svg.json'];
/** Two of those that `prepare-hosting.mjs` asks for: search engines must stay away from the addresses of the host, and from them only. */
const HEADERS = { 'x-robots-tag': new URL(address).hostname.endsWith('.pages.dev') ? 'noindex' : null, 'x-content-type-options': 'nosniff' };
/** Cloudflare can need a moment to give the new files everywhere. */
const TRIES = 10;
const BETWEEN_TRIES = 6000;
const LONGEST_ANSWER = 10_000;

const read = path => readFileSync(join(site, path));
/** Cloudflare adds its measure of visits at the end of each page, between two comments. */
const withoutMeasure = html => html.replace(/<!-- Cloudflare Pages Analytics -->.*?<!-- Cloudflare Pages Analytics -->/s, '');
/** The scripts and the styles of a page: their names change with their content. */
const filesOf = html => [...new Set([...html.matchAll(/(?:src|href)="([^":]+\.(?:js|css))"/g)].map(([, name]) => name))];

async function get(path, status = 200) {
  const response = await fetch(new URL(path, address), { signal: AbortSignal.timeout(LONGEST_ANSWER) });
  if (response.status !== status) throw new Error(`${path} answers ${response.status} instead of ${status}`);
  return response;
}

async function checkPage(path, file) {
  const response = await get(path);
  if (withoutMeasure(await response.text()) !== read(file).toString()) throw new Error(`${path} is not the page that was built`);
  for (const [header, value] of Object.entries(HEADERS)) {
    if (response.headers.get(header) !== value) throw new Error(`${path} has the header ${header}: ${response.headers.get(header)} instead of ${value}`);
  }
}

async function checkFile(path) {
  const response = await get(`/${path}`);
  if (!Buffer.from(await response.arrayBuffer()).equals(read(path))) throw new Error(`/${path} is not the file that was built`);
}

const files = filesOf(read('fr/index.html').toString()).map(name => `fr/${name}`);
if (files.length < 2) throw new Error('No script nor style was found in the built home page');
const checks = [
  ...Object.entries(PAGES).map(([path, file]) => () => checkPage(path, file)),
  ...[...files, ...DATA].map(path => () => checkFile(path)),
  () => get('/fr/this-page-does-not-exist', 404)
];

let left = checks;
for (let attempt = 1; left.length > 0; attempt++) {
  const results = await Promise.allSettled(left.map(check => check()));
  const problems = results.flatMap(({ reason }) => reason ? [reason.message] : []);
  left = left.filter((_, i) => results[i].status === 'rejected');
  if (left.length === 0) break;
  console.log(`Try ${attempt} of ${TRIES}:\n  ${problems.join('\n  ')}`);
  if (attempt === TRIES) {
    console.error(`${address} is not the site that was built.`);
    process.exit(1);
  }
  await wait(BETWEEN_TRIES);
}
console.log(`${address} answers with the files that were built (${checks.length} checks).`);
