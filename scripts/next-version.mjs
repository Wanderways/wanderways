// Prints the version the site is about to be published under: the next release, or the last one if no commit calls for a new one.
import { execFileSync } from 'node:child_process';
import semanticRelease from 'semantic-release';

// Only the version goes to the standard output, so that the CI can read it.
const result = await semanticRelease({ dryRun: true }, { stdout: process.stderr, stderr: process.stderr });
const lastTag = () => execFileSync('git', ['describe', '--tags', '--abbrev=0', '--match', 'v*'], { encoding: 'utf8' }).trim();

console.log(result ? result.nextRelease.version : lastTag().slice(1));
