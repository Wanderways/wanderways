// Completes the built site for a static host: shared images, home page of the root, page of each address, and headers.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

const SITE = fileURLToPath(new URL('../dist/wanderways', import.meta.url));
const LOCALES = { en: 'en-US', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', pt: 'pt-PT' };

const read = path => JSON.parse(readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8'));
const sections = read('../src/app/shared/addresses/addresses.json');

const addressesIn = language => {
  // Maps that are not listed can be opened too, so read the folder rather than the catalogue.
  const maps = readdirSync(join(SITE, 'assets/geo-data', language, 'maps')).map(file => file.replace('.json', ''));
  const groups = JSON.parse(readFileSync(join(SITE, 'assets/geo-data', language, 'map-groups.json'), 'utf8')).map(({ slug }) => slug);
  return [...Object.values(sections).map(section => section[language]), ...[...maps, ...groups].map(slug => `${sections.maps[language]}/${slug}`)];
};

// Angular copies the same images and data into each language: keep one, at an address they all share.
rmSync(join(SITE, 'assets'), { recursive: true, force: true });
renameSync(join(SITE, LOCALES.en, 'assets'), join(SITE, 'assets'));

for (const [language, locale] of Object.entries(LOCALES)) {
  rmSync(join(SITE, locale, 'assets'), { recursive: true, force: true });
  // Angular names the folders after its locales.
  rmSync(join(SITE, language), { recursive: true, force: true });
  renameSync(join(SITE, locale), join(SITE, language));

  const page = join(SITE, language, 'index.html');
  // The host answers /fr/cartes with cartes.html, and any unknown address with the closest 404.html.
  for (const address of [...addressesIn(language), '404']) {
    const copy = join(SITE, language, `${address}.html`);
    mkdirSync(dirname(copy), { recursive: true });
    copyFileSync(page, copy);
  }
}

const links = Object.entries({ en: 'English', fr: 'Français', de: 'Deutsch', es: 'Español', pt: 'Português' })
  .map(([language, name]) => `<li><a href="/${language}/" lang="${language}">${name}</a></li>`)
  .join('');

const root = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Wanderways</title>
<script>
  const languages = ${JSON.stringify(Object.keys(LOCALES))};
  const language = navigator.languages.map(name => name.slice(0, 2).toLowerCase()).find(name => languages.includes(name)) || 'en';
  location.replace('/' + language + '/');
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
