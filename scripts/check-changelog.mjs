// Checks the versions of the changelog page (docs/adr/0007-versions-automatiques.md): one that was not there at the last
// release must have the number that semantic-release will give to the commits made since.
// It reads neither the dates nor the texts: a line added to a version already released is not seen.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { analyzeCommits } from '@semantic-release/commit-analyzer';

const CHANGELOG = 'apps/web/src/app/core/changelog/changelog.ts';

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const versionsIn = text => [...text.matchAll(/^ {4}version: '(.+)',$/gm)].map(([, version]) => version);

const lastTag = git('describe', '--tags', '--abbrev=0', '--match', 'v*');
const commits = git('log', '--format=%H%x00%B%x01', `${lastTag}..HEAD`)
  .split('\x01').map(commit => commit.trim()).filter(Boolean)
  .map(commit => {
    const [hash, message] = commit.split('\0');
    return { hash, message };
  });
const type = await analyzeCommits({ preset: 'conventionalcommits' }, { commits, cwd: process.cwd(), logger: { log() {} } });

const [major, minor, patch] = lastTag.slice(1).split('.').map(Number);
const next = { major: `${major + 1}.0.0`, minor: `${major}.${minor + 1}.0`, patch: `${major}.${minor}.${patch + 1}` }[type];

const versions = versionsIn(readFileSync(CHANGELOG, 'utf8'));
if (versions.length === 0) throw new Error(`No version was read in ${CHANGELOG}.`);

let published;
try {
  published = versionsIn(git('show', `${lastTag}:${CHANGELOG}`));
} catch {
  // The page did not exist yet: it can tell the versions already released.
  published = git('tag', '--list', 'v*').split('\n').map(tag => tag.slice(1));
}

const wrong = versions.filter(version => version !== next && !published.includes(version));
if (wrong.length > 0) {
  console.error(`Wrong version in the changelog: ${wrong.join(', ')}. ${next ? `The next one is ${next}.` : 'These commits do not make a new version: tell the change in the entry of the next one.'}`);
  process.exit(1);
}
console.log(next ? `The next version is ${next}: ${versions.includes(next) ? 'it is' : 'it is not'} in the changelog.` : 'No new version.');
