// Dependencies go one way: apps use packages, and game-core uses nothing at all (docs/adr/0004).
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';

const ALLOWED = {
  'packages/game-core': [],
  'packages/geo-data': ['@wanderways/game-core', 'yaml', 'zod'],
};
const TEST_ONLY = ['vitest'];
const IMPORT = /(?:\bfrom|\bimport|\bimport\s*\(|\brequire\s*\()\s*['"]([^'"]+)['"]/g;

const problems = [];

for (const directory of readdirSync('packages')) {
  const name = `packages/${directory}`;
  const allowed = ALLOWED[name];
  if (!allowed) {
    problems.push(`${name}: declare its allowed dependencies in ${relative('.', process.argv[1])}`);
    continue;
  }

  const { dependencies = {} } = JSON.parse(readFileSync(join(name, 'package.json'), 'utf8'));
  for (const dependency of Object.keys(dependencies)) {
    if (!allowed.includes(dependency)) problems.push(`${name}/package.json depends on ${dependency}`);
  }

  for (const entry of readdirSync(join(name, 'src'), { recursive: true })) {
    if (!entry.endsWith('.ts')) continue;
    const file = join(name, 'src', entry);
    const extra = entry.endsWith('.test.ts') ? TEST_ONLY : [];
    for (const [, target] of readFileSync(file, 'utf8').matchAll(IMPORT)) {
      const accepted = target.startsWith('.')
        ? resolve(dirname(file), target).startsWith(resolve(name) + sep)
        : [...allowed, ...extra].includes(target) ||
          (target.startsWith('node:') && name !== 'packages/game-core');
      if (!accepted) problems.push(`${file} imports ${target}`);
    }
  }
}

if (problems.length > 0) {
  console.error(`Forbidden dependencies:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log('Dependencies go the right way.');
