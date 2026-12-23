// Completes the built site for a static host: home page of the root, page of each address, and headers.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

const SITE = fileURLToPath(new URL('../dist/wanderways', import.meta.url));
const LANGUAGES = { en: 'en-US', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', pt: 'pt-PT' };

/** Keep in step with the routes of the application. */
const ADDRESSES = ['maps', 'credits', 'sightseeing', 'game/time-trial'];

for (const folder of Object.values(LANGUAGES)) {
  const page = join(SITE, folder, 'index.html');
  // The host answers /fr-FR/maps with maps.html, and any unknown address with the closest 404.html.
  for (const address of [...ADDRESSES, '404']) {
    const copy = join(SITE, folder, `${address}.html`);
    mkdirSync(dirname(copy), { recursive: true });
    copyFileSync(page, copy);
  }
}

const links = Object.entries({ en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', pt: 'Português' })
  .map(([language, name]) => `<li><a href="/${LANGUAGES[language]}/" lang="${language}">${name}</a></li>`)
  .join('');

const root = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Wanderways</title>
<script>
  const folders = ${JSON.stringify(LANGUAGES)};
  const language = navigator.languages.map(name => name.slice(0, 2).toLowerCase()).find(name => folders[name]) || 'en';
  location.replace('/' + folders[language] + '/');
</script>
</head>
<body><h1>Wanderways</h1><ul>${links}</ul></body>
</html>
`;
writeFileSync(join(SITE, 'index.html'), root);
writeFileSync(join(SITE, '404.html'), root);

// Search engines stay away until the site has its own domain (docs/adr/0005-adresses-et-referencement.md).
writeFileSync(join(SITE, '_headers'), `/*
  X-Robots-Tag: noindex
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
`);
