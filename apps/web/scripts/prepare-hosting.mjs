// Completes the built site for a static host: shared images, home page of the root, a file for each page, and headers.
import { existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';

const SITE = fileURLToPath(new URL('../dist/wanderways', import.meta.url));
const LOCALES = { en: 'en-US', fr: 'fr-FR', de: 'de-DE', es: 'es-ES', pt: 'pt-PT' };

const read = path => JSON.parse(readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8'));
const sections = read('../src/app/shared/addresses/addresses.json');
const { origin } = read('../src/app/shared/addresses/site.json');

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

  // Angular generates each page as a folder: the host answers /fr/cartes with cartes.html, without a trailing slash.
  for (const address of addressesIn(language)) {
    const folder = join(SITE, language, address);
    if (!existsSync(join(folder, 'index.html'))) throw new Error(`No page was generated for /${language}/${address}.`);
    renameSync(join(folder, 'index.html'), `${folder}.html`);
    if (readdirSync(folder).length === 0) rmSync(folder, { recursive: true });
  }
  // Angular writes the fonts of a generated page from the root of the site, while they are in the folder of its language.
  for (const file of readdirSync(join(SITE, language), { recursive: true }).filter(name => name.endsWith('.html') && name !== 'index.csr.html')) {
    const path = join(SITE, language, file);
    const html = readFileSync(path, 'utf8');
    if (!html.includes('"/media/')) throw new Error(`No font to put in the folder of its language in /${language}/${file}.`);
    // It also preloads the fonts of symbols, because it takes the line breaks of the page for symbols. The page asks for them if it needs them.
    const light = html.replaceAll(/<link rel="preload" as="font"[^>]*\/roboto-symbols-[^>]*>/g, '');
    if (light === html) throw new Error(`No font of symbols is preloaded any more in /${language}/${file}: remove this step.`);
    writeFileSync(path, light.replaceAll('"/media/', `"/${language}/media/`));
  }
  // Any unknown address gets the closest 404.html: the page without content, that the site fills in the browser.
  renameSync(join(SITE, language, 'index.csr.html'), join(SITE, language, '404.html'));
}
rmSync(join(SITE, 'prerendered-routes.json'));

// Every page in every language, for search engines: each address with the same page in the other languages.
const readJson = path => JSON.parse(readFileSync(path, 'utf8'));
const pageAddress = (language, section, slugs) =>
  `/${language}/${section === 'home' ? '' : [sections[section][language], ...(slugs ? [slugs[language]] : [])].join('/')}`;
const mapsFolder = join(SITE, 'assets/geo-data/en/maps');
const pages = [
  ...['home', ...Object.keys(sections)].map(section => ({ section })),
  ...readdirSync(mapsFolder).map(file => ({ section: 'maps', slugs: readJson(join(mapsFolder, file)).slugs })),
  ...readJson(join(SITE, 'assets/geo-data/en/map-groups.json')).map(({ slugs }) => ({ section: 'maps', slugs }))
];
const languages = Object.keys(LOCALES);
const urls = pages.flatMap(({ section, slugs }) => {
  const alternates = [
    ...languages.map(language => `<xhtml:link rel="alternate" hreflang="${language}" href="${origin}${pageAddress(language, section, slugs)}"/>`),
    `<xhtml:link rel="alternate" hreflang="x-default" href="${origin}/"/>`
  ].join('');
  return languages.map(language => `<url><loc>${origin}${pageAddress(language, section, slugs)}</loc>${alternates}</url>`);
});
writeFileSync(join(SITE, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`);
writeFileSync(join(SITE, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${origin}/sitemap.xml
`);

// Each page's preview picture must exist, or sites would show none when it is shared.
for (const language of languages) {
  for (const address of ['', ...addressesIn(language)]) {
    const file = address ? join(SITE, language, `${address}.html`) : join(SITE, language, 'index.html');
    const image = readFileSync(file, 'utf8').match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    if (!image || !existsSync(join(SITE, image.replace(origin, '')))) throw new Error(`No preview picture for ${file}: ${image}`);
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

// Search engines only list the site at its own address, neither at that of the host nor the previews of pull requests.
writeFileSync(join(SITE, '_headers'), `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY

https://:project.pages.dev/*
  X-Robots-Tag: noindex

https://:version.:project.pages.dev/*
  X-Robots-Tag: noindex
`);
