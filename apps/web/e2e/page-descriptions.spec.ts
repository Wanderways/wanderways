import { expect, test } from '@playwright/test';

const ORIGIN = 'https://wanderways.pages.dev';

test('a page tells search engines what it is about, in its HTML', async ({ request }) => {
  const html = await (await request.get('/fr/cartes/departements-francais')).text();

  expect(html).toContain('<title>Départements français · Wanderways</title>');
  expect(html).toContain('<meta name="description" content="Les 101 départements français : 96 en métropole et 5 outre-mer. Trouvez-les tous de mémoire avant la fin du temps.">');
  expect(html).toContain(`<link rel="canonical" href="${ORIGIN}/fr/cartes/departements-francais">`);
  expect(html).toContain(`<link rel="alternate" hreflang="de" href="${ORIGIN}/de/karten/franzoesische-departements">`);
  expect(html).toContain(`<link rel="alternate" hreflang="x-default" href="${ORIGIN}/">`);

  const image = html.match(/<meta property="og:image" content="([^"]+)"/)![1];
  expect(image).toBe(`${ORIGIN}/assets/thumbnails/FRANCE_DEPARTMENTS/preview.jpg`);
  expect((await request.get(image.replace(ORIGIN, ''))).headers()['content-type']).toBe('image/jpeg');
});

test('every address of the sitemap leads to a page', async ({ request }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  const addresses = [...new Set([...sitemap.matchAll(/(?:loc>|href=")(https:[^<"]+)/g)].map(([, url]) => url.replace(ORIGIN, '')))];

  expect(addresses.length).toBeGreaterThan(95);
  for (const address of addresses) {
    expect((await request.get(address)).status(), address).toBe(200);
  }
});

test('the description follows the page in the browser', async ({ page }) => {
  await page.goto('/en/maps');
  await page.getByRole('navigation', { name: 'Maps by place' }).getByRole('link', { name: 'Japan' }).click();

  await expect(page).toHaveTitle('Japan · Wanderways');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${ORIGIN}/en/maps/japan`);
  await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(6);
});
