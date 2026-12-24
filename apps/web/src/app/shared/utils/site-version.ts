/** Replaced by the build: see `define` in angular.json, and the `build` script of package.json. */
declare const SITE_VERSION: string;

const RELEASES = 'https://github.com/Wanderways/wanderways/releases/tag';

/** The published version, such as 0.3.0, or "dev" on a site that is not a release. */
export const siteVersion: string = SITE_VERSION;

/** The release notes of a version, if it is a release. */
export function releaseNotesUrl(version: string): string | undefined {
  return /^\d+\.\d+\.\d+$/.test(version) ? `${RELEASES}/v${version}` : undefined;
}
