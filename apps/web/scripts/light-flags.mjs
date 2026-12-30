// Draws the light version of each flag, for those shown small: WebP pictures 72 pixels high, sharp at 24 pixels on a 3x screen.
// To run again when a flag changes, such as with a new version of flag-icons. With `--check`, only tells if it is needed.
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

const HEIGHT = 72;
/** The lightest is kept: plain flags are lighter without loss, which is what a quality of 1 means. */
const QUALITIES = [0.85, 1];
const folder = path => fileURLToPath(new URL(path, import.meta.url));
const SOURCES = [folder('../external/flags'), folder('../src/assets/flags')];
const LIGHT = folder('../src/assets/flags/light');
/** What each light flag was drawn from, and how: a change is seen without drawing it again. */
const DRAWN_FROM = folder('light-flags.json');
/** The widths of the flags that have neither the shape of a country (4:3) nor the usual one inside a country (3:2). */
const UNUSUAL_WIDTHS = folder('../src/app/shared/utils/unusual-flag-widths.json');

const byName = ([a], [b]) => a < b ? -1 : 1;
const flags = new Map(SOURCES.flatMap(source => readdirSync(source).filter(file => file.endsWith('.svg'))
  .map(file => [basename(file, '.svg'), readFileSync(join(source, file))])));
const hashes = Object.fromEntries([...flags].sort(byName)
  .map(([name, svg]) => [name, createHash('sha256').update(svg).update(JSON.stringify([HEIGHT, QUALITIES])).digest('hex').slice(0, 16)]));

if (process.argv.includes('--check')) check();
else await draw();

function check() {
  const drawnFrom = JSON.parse(readFileSync(DRAWN_FROM, 'utf8'));
  const light = new Set(readdirSync(LIGHT).map(file => basename(file, '.webp')));
  const names = new Set([...Object.keys(hashes), ...Object.keys(drawnFrom), ...light]);
  const wrong = [...names].filter(name => !light.has(name) || !hashes[name] || drawnFrom[name] !== hashes[name]);
  if (wrong.length > 0) {
    console.error(`Light flags missing or out of date: ${wrong.join(', ')}. Run: npm run flags -w @wanderways/web`);
    process.exit(1);
  }
  const reserved = JSON.parse(readFileSync(UNUSUAL_WIDTHS, 'utf8'));
  const widths = Object.fromEntries([...light].map(name => [name, widthOf(readFileSync(join(LIGHT, `${name}.webp`)))]));
  const misplaced = [...new Set([...light, ...Object.keys(reserved)])].filter(name => (reserved[name] ?? usualWidth(name)) !== widths[name]);
  if (misplaced.length > 0) {
    console.error(`Wrong widths in unusual-flag-widths.json: ${misplaced.join(', ')}. Run: npm run flags -w @wanderways/web`);
    process.exit(1);
  }
  console.log(`The ${light.size} light flags are up to date.`);
}

/** 4:3 for a country, 3:2 inside a country. */
function usualWidth(name) {
  return HEIGHT * (name.includes('-') && name === name.toUpperCase() ? 3 / 2 : 4 / 3);
}

/** The width written at the start of a WebP picture, in one of its three formats. */
function widthOf(webp) {
  const format = webp.toString('latin1', 12, 16);
  if (format === 'VP8X') return webp.readUIntLE(24, 3) + 1;
  if (format === 'VP8L') return (webp.readUInt16LE(21) & 0x3fff) + 1;
  return webp.readUInt16LE(26) & 0x3fff;
}

async function draw() {
  // Only needed to draw: the check runs without a browser.
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  if (existsSync(LIGHT)) rmSync(LIGHT, { recursive: true });
  mkdirSync(LIGHT);
  let total = 0;
  const widths = {};
  for (const [name, svg] of flags) {
    const { width, pictures } = await page.evaluate(drawInPage, { address: `data:image/svg+xml;base64,${svg.toString('base64')}`, height: HEIGHT, qualities: QUALITIES });
    const [lightest] = pictures.map(picture => withoutProfile(Buffer.from(picture.split(',')[1], 'base64'))).sort((a, b) => a.length - b.length);
    if (width !== usualWidth(name)) widths[name] = width;
    writeFileSync(join(LIGHT, `${name}.webp`), lightest);
    total += lightest.length;
  }
  await browser.close();
  writeFileSync(UNUSUAL_WIDTHS, `${JSON.stringify(Object.fromEntries(Object.entries(widths).sort(byName)), null, 2)}\n`);
  writeFileSync(DRAWN_FROM, `${JSON.stringify(hashes, null, 2)}\n`);
  console.log(`${flags.size} light flags drawn, ${Math.round(total / 1024)} KB in all.`);
}

/** Runs in the browser. */
async function drawInPage({ address, height, qualities }) {
  const { document, Image } = globalThis;
  const flag = new Image();
  flag.src = address;
  await flag.decode();
  const canvas = document.createElement('canvas');
  canvas.height = height;
  canvas.width = Math.round(height * flag.naturalWidth / flag.naturalHeight);
  canvas.getContext('2d').drawImage(flag, 0, 0, canvas.width, canvas.height);
  return { width: canvas.width, pictures: qualities.map(quality => canvas.toDataURL('image/webp', quality)) };
}

/** Chrome adds a colour profile of 500 bytes, for the colours that every browser takes by default. */
function withoutProfile(webp) {
  const chunks = [];
  for (let start = 12; start < webp.length;) {
    const size = 8 + webp.readUInt32LE(start + 4);
    const chunk = Buffer.from(webp.subarray(start, start + size + size % 2));
    const type = chunk.toString('latin1', 0, 4);
    // The flag of the header that announces a profile
    if (type === 'VP8X') chunk[8] &= ~0x20;
    if (type !== 'ICCP') chunks.push(chunk);
    start += chunk.length;
  }
  const body = Buffer.concat(chunks);
  const header = Buffer.from(webp.subarray(0, 12));
  header.writeUInt32LE(4 + body.length, 4);
  return Buffer.concat([header, body]);
}
