import { expect, test } from '@playwright/test';

for (const [language, maps, sections] of [
  ['en', 'maps', { 'World and continents': ['World', 'Europe', 'Africa', 'South America', 'Asia', 'North America'], Countries: ['France', 'Japan'] }],
  ['fr', 'cartes', { 'Monde et continents': ['Monde', 'Europe', 'Afrique', 'Amérique du Sud', 'Asie', 'Amérique du Nord'], Pays: ['France', 'Japon'] }],
  ['de', 'karten', { 'Welt und Kontinente': ['Welt', 'Europa', 'Afrika', 'Südamerika', 'Asien', 'Nordamerika'], Länder: ['Frankreich', 'Japan'] }],
  ['es', 'mapas', { 'Mundo y continentes': ['Mundo', 'Europa', 'África', 'América del Sur', 'Asia', 'América del Norte'], Países: ['Francia', 'Japón'] }],
  ['pt', 'mapas', { 'Mundo e continentes': ['Mundo', 'Europa', 'África', 'América do Sul', 'Ásia', 'América do Norte'], Países: ['França', 'Japão'] }]
] as const) {
  test(`the maps page shows each place in its section in ${language}`, async ({ page }) => {
    await page.goto(`/${language}/${maps}`);
    for (const [title, places] of Object.entries(sections)) {
      const section = page.locator('section', { has: page.getByRole('heading', { name: title, exact: true }) });
      await expect(section.getByRole('link')).toHaveText([...places]);
      for (const picture of await section.locator('img').all()) {
        await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
      }
    }
  });
}

test('on a phone, only the sections scroll sideways', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/fr/cartes');
  const countries = page.locator('section', { hasText: 'Pays' }).last().locator('ul');
  expect(await countries.evaluate(list => list.scrollWidth > list.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('the continents are announced, without a link', async ({ page }) => {
  await page.goto('/fr/cartes');
  const upcoming = page.getByRole('listitem').filter({ hasText: 'Pas encore disponible' });
  await expect(upcoming.locator('.name')).toHaveText(['Océanie']);
  await expect(upcoming.getByRole('link')).toHaveCount(0);
});
