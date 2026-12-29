import { expect, test } from '@playwright/test';

for (const [language, maps, sections] of [
  ['en', 'maps', { 'World and continents': ['World', 'Europe', 'Africa', 'South America', 'Asia', 'North America', 'Oceania'], Countries: ['France', 'Japan'] }],
  ['fr', 'cartes', { 'Monde et continents': ['Monde', 'Europe', 'Afrique', 'Amérique du Sud', 'Asie', 'Amérique du Nord', 'Océanie'], Pays: ['France', 'Japon'] }],
  ['de', 'karten', { 'Welt und Kontinente': ['Welt', 'Europa', 'Afrika', 'Südamerika', 'Asien', 'Nordamerika', 'Ozeanien'], Länder: ['Frankreich', 'Japan'] }],
  ['es', 'mapas', { 'Mundo y continentes': ['Mundo', 'Europa', 'África', 'América del Sur', 'Asia', 'América del Norte', 'Oceanía'], Países: ['Francia', 'Japón'] }],
  ['pt', 'mapas', { 'Mundo e continentes': ['Mundo', 'Europa', 'África', 'América do Sul', 'Ásia', 'América do Norte', 'Oceânia'], Países: ['França', 'Japão'] }]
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

for (const width of [320, 390, 599]) {
  test(`on a phone ${width} px wide, the places are in two columns under the world, and nothing scrolls sideways`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    for (const address of ['/en/maps', '/fr/cartes', '/de/karten', '/es/mapas', '/pt/mapas']) {
      await page.goto(address);
      const lists = page.locator('app-maps-page ul');
      await expect(lists).toHaveCount(2);
      const [[world, ...continents], countries] = await lists.evaluateAll(all => all.map(list => [...list.children].map(place => {
        const { left, right, top } = place.getBoundingClientRect();
        const name = place.querySelector('.name')!;
        const text = document.createRange();
        text.selectNodeContents(name);
        // Nothing unseen under the name
        const isTight = Math.abs(text.getBoundingClientRect().height - name.getBoundingClientRect().height) < 6;
        return { left, right, top, fits: name.scrollWidth <= name.clientWidth && isTight };
      })));
      expect(continents, address).toHaveLength(6);
      const [start, end] = [world.left, world.right];
      expect(start, address).toBeGreaterThan(0);
      expect(end, address).toBeLessThan(width);
      for (const row of [continents.slice(0, 2), continents.slice(2, 4), continents.slice(4), countries]) {
        expect(row[0].top, address).toBe(row[1].top);
        expect(row[0].left, address).toBeCloseTo(start);
        expect(row[1].left, address).toBeGreaterThan(row[0].right);
        expect(row[1].right, address).toBeCloseTo(end);
        expect(row.every(({ fits }) => fits), address).toBe(true);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), address).toBe(true);
    }
  });
}

test('on a phone, with letters twice as large, no place is cut', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/fr/cartes');
  await page.addStyleTag({ content: 'html { font-size: 32px; }' });
  const edges = await page.locator('app-maps-page li').evaluateAll(places => places.map(place => place.getBoundingClientRect().right));
  expect(edges).toHaveLength(9);
  expect(Math.max(...edges)).toBeLessThan(320);
});

test('on a phone, the photos have their shape before they are loaded', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.route(/map-groups\/[A-Z_]+\.webp$/, () => undefined);
  await page.goto('/fr/cartes', { waitUntil: 'commit' });
  const photos = page.locator('app-maps-page .picture');
  await expect(photos).toHaveCount(9);
  // 9:4 for the world, 3:2 for the others, give or take a pixel
  const distances = () => photos.evaluateAll(all => all.map((photo, i) => Math.abs(photo.clientHeight - photo.clientWidth / (i === 0 ? 9 / 4 : 3 / 2))));
  await expect.poll(async () => Math.max(...await distances())).toBeLessThanOrEqual(1);
});
