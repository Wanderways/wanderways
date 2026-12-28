// Serves the built site by the rules of Cloudflare Pages. With `--compress`, texts are compressed like there, to measure their weight.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join, normalize } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { brotliCompressSync, constants } from 'node:zlib';

const ROOT = fileURLToPath(new URL('../dist/wanderways', import.meta.url));
const TYPES = {
  '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain', '.ttf': 'font/ttf'
};

const COMPRESSED = ['.css', '.html', '.js', '.json', '.svg', '.xml', '.txt', '.ttf'];
const compress = process.argv.includes('--compress');
/** Each file is compressed once: the time it takes must not be measured. */
const compressed = new Map();

function compressedFile(file) {
  if (!compressed.has(file)) compressed.set(file, brotliCompressSync(readFileSync(file), { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } }));
  return compressed.get(file);
}

const isFile = path => existsSync(path) && statSync(path).isFile();

/** An unknown address gets the 404 page of the closest folder. */
function notFoundPage(path) {
  const page = join(ROOT, path, '404.html');
  return isFile(page) || path === '/' ? page : notFoundPage(dirname(path));
}

createServer((request, response) => {
  const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
  const candidates = path.endsWith('/') ? [join(ROOT, path, 'index.html')] : [join(ROOT, path), join(ROOT, `${path}.html`)];
  const found = candidates.find(isFile);
  const file = found ?? notFoundPage(path);
  const headers = { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' };
  if (compress && COMPRESSED.includes(extname(file))) {
    response.writeHead(found ? 200 : 404, { ...headers, 'Content-Encoding': 'br' }).end(compressedFile(file));
    return;
  }
  response.writeHead(found ? 200 : 404, headers);
  createReadStream(file).pipe(response);
}).listen(Number(process.argv[2]), '127.0.0.1');
