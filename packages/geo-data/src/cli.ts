import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { exportFiles } from './export.js';
import { loadGeoData } from './load.js';
import { validate } from './validate.js';

const OUTPUT = fileURLToPath(new URL('../dist', import.meta.url));

const data = loadGeoData();
const problems = validate(data);
if (problems.length > 0) {
  console.error(`${problems.length} problem(s) in the geographic data:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`${data.maps.length} maps and ${data.territories.length} territories are valid.`);

if (process.argv[2] === 'build') {
  rmSync(OUTPUT, { recursive: true, force: true });
  const files = Object.entries(exportFiles(data));
  for (const [path, content] of files) {
    const file = join(OUTPUT, path);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, JSON.stringify(content));
  }
  console.log(`${files.length} files written to ${OUTPUT}.`);
}
