import { releaseNotesUrl, siteVersion } from './site-version';

describe('site version', () => {
  it('links a release to its notes', () => {
    expect(releaseNotesUrl('0.3.0')).toBe('https://github.com/Wanderways/wanderways/releases/tag/v0.3.0');
  });

  it('has no notes outside a release', () => {
    expect(siteVersion).toBe('dev');
    expect(releaseNotesUrl(siteVersion)).toBeUndefined();
  });
});
