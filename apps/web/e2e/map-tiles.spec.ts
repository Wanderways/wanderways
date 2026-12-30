import { expect, test } from '@playwright/test';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

for (const [language, home] of [
  ['en', 'Home'], ['fr', 'Accueil'], ['de', 'Startseite'], ['es', 'Inicio'], ['pt', 'Início']
]) {
  test(`map tiles and menu in ${language}`, async ({ page }) => {
    const names = new Set<string>();
    // The home page shows four maps, and others the weeks after: six weeks show the twenty-four maps.
    for (const now of Array.from({ length: 6 }, (_, week) => Date.now() + week * WEEK_MS)) {
      await page.clock.setFixedTime(now);
      await page.goto(`/${language}/`);
      await expect(page.getByText(home, { exact: true })).toBeVisible();

      const tiles = page.locator('article[app-map-tile]');
      await expect(tiles).toHaveCount(4);
      for (const tile of await tiles.all()) {
        const name = tile.locator('h1 span');
        names.add(await name.innerText());
        expect(await name.evaluate(element => element.scrollWidth <= element.clientWidth), await name.innerText()).toBe(true);
        expect((await name.boundingBox())!.height, await name.innerText()).toBeLessThanOrEqual(45);

        await expect(tile.locator('.photo'), await name.innerText()).toHaveCSS('background-image', /^url\("data:image\/webp/);
        await tile.scrollIntoViewIfNeeded();
        const picture = tile.locator('.photo img');
        await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
      }
    }
    expect(names.size).toBe(24);
  });
}

test('the maps of the week come from four places, and change places every week', async ({ page, request }) => {
  const maps: { id: string; group: string }[] = await (await request.get('/assets/geo-data/fr/maps.json')).json();
  let lastWeek: string[] = [];
  for (let week = 0; week < 6; week++) {
    await page.clock.setFixedTime(Date.parse('2026-12-28T12:00:00Z') + week * WEEK_MS);
    // The page is written with the maps of the week it was built in: the site replaces them when it starts.
    await page.goto('/fr/', { waitUntil: 'networkidle' });
    const photos = await page.locator('.map-cards .photo img').evaluateAll(images => images.map(image => image.getAttribute('src')!));
    const places = photos.map(photo => maps.find(({ id }) => photo.includes(`/${id}/`))!.group).toSorted();
    expect(new Set(places).size, places.join()).toBe(4);
    expect(places).not.toEqual(lastWeek);
    lastWeek = places;
  }
});

test('on a computer, the maps of the week are all in sight, four or two in a row', { tag: '@webkit' }, async ({ page }) => {
  await page.goto('/fr/');
  for (const [width, columns] of [[640, 2], [1024, 2], [1280, 2], [1440, 4], [1920, 4], [2560, 4]]) {
    await page.setViewportSize({ width, height: 900 });
    // The menu goes beside the page or above it.
    await expect.poll(() => page.locator('article[app-map-tile]').evaluateAll(tiles => {
      const tops = tiles.map(tile => Math.round(tile.getBoundingClientRect().top));
      return tops.filter(top => top === tops[0]).length;
    }), `${width} px`).toBe(columns);
    const isScrolled = (selector: string) => page.locator(selector).evaluate(element => element.scrollWidth > element.clientWidth);
    expect([await isScrolled('.map-cards'), await isScrolled('html')], `${width} px`).toEqual([false, false]);
    // The last tile does not touch the edge of the window.
    const right = await page.locator('article[app-map-tile]').nth(columns - 1).evaluate(tile => innerWidth - tile.getBoundingClientRect().right);
    expect(right, `${width} px`).toBeGreaterThanOrEqual(45);
    const buttons = await page.locator('article[app-map-tile] a').evaluateAll(all => all.map(button => Math.round(button.getBoundingClientRect().top)));
    expect(new Set(buttons).size, `${width} px`).toBe(4 / columns);
  }
});

for (const [device, width, density, photo] of [['a small computer', 1366, 1, 'M'], ['a large screen', 1920, 1, 'S'], ['a phone', 390, 3, 'M']] as const) {
  test.describe(`on ${device}`, () => {
    test.use({ viewport: { width, height: 900 }, deviceScaleFactor: density });

    test('the photos of the maps of the week are as sharp as they need to be', async ({ page }) => {
      await page.goto('/fr/');
      const image = page.locator('.map-cards .photo img').first();
      await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.currentSrc)).toMatch(new RegExp(`/${photo}\\.webp$`));
    });
  });
}

for (const language of ['en', 'fr', 'de', 'es', 'pt']) {
  for (const [width, sizes] of [[601, [24]], [1024, [24, 32]]] as const) {
    test(`at ${width} px, large letters do not cut the names of the maps of the week in ${language}`, async ({ page }) => {
      // Before the page opens: the menu takes a moment to follow the window.
      await page.setViewportSize({ width, height: 900 });
      for (let week = 0; week < 6; week++) {
        await page.clock.setFixedTime(Date.parse('2026-12-28T12:00:00Z') + week * WEEK_MS);
        await page.goto(`/${language}/`, { waitUntil: 'networkidle' });
        for (const letters of sizes) {
          await page.evaluate(size => { document.documentElement.style.fontSize = `${size}px`; }, letters);
          const cut = await page.locator('article[app-map-tile] h1').evaluateAll(titles =>
            titles.filter(title => title.scrollWidth > title.clientWidth).map(title => title.textContent!.trim()));
          expect(cut, `week ${week}, letters of ${letters} px`).toEqual([]);
        }
      }
    });
  }
}

test('the tiles of the home page show their photos before the site starts, and never their colour in place of them', async ({ page }) => {
  // The site never starts: the page is only what was generated in advance.
  await page.route(/\.js$/, () => undefined);
  const { promise: asked, resolve: send } = Promise.withResolvers<void>();
  await page.route(/\/[SM]\.webp$/, async route => {
    await asked;
    await route.continue();
  });
  await page.goto('/fr/', { waitUntil: 'commit' });
  const photos = page.locator('.map-cards .photo');
  await expect(photos).toHaveCount(4);
  const sizes = () => page.locator('.map-cards article').evaluateAll(tiles => tiles.map(tile => tile.getBoundingClientRect().height));
  const before = await sizes();
  for (const photo of await photos.all()) {
    await expect(photo).toHaveCSS('background-image', /^url\("data:image\/webp/);
    // Without transparency, even before the tiny photo is drawn
    await expect(photo).toHaveCSS('background-color', 'rgb(36, 59, 85)');
    const [box, tile] = [(await photo.boundingBox())!, (await photo.locator('xpath=..').boundingBox())!];
    expect(box).toEqual({ x: tile.x, y: tile.y, width: tile.width, height: 80 });
  }

  send();
  const real = photos.first().locator('img');
  await expect.poll(() => real.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
  await expect(real).toHaveCSS('opacity', '1');
  expect(await sizes()).toEqual(before);
});

for (const language of ['en', 'fr', 'de', 'es', 'pt']) {
  test(`on a phone, the maps of the week are in two columns in ${language}`, async ({ page }) => {
    // From the start: just after a large window shrinks, the menu is still beside the page for a moment.
    await page.setViewportSize({ width: 320, height: 800 });
    const names = new Set<string>();
    // Six weeks show the twenty-four maps.
    for (let week = 0; week < 6; week++) {
      await page.clock.setFixedTime(Date.parse('2026-12-28T12:00:00Z') + week * WEEK_MS);
      await page.goto(`/${language}/`, { waitUntil: 'networkidle' });
      for (const [width, letters] of [[320, 16], [390, 16], [599, 16], [320, 32], [320, 40]]) {
        await page.setViewportSize({ width, height: 800 });
        await page.evaluate(size => { document.documentElement.style.fontSize = `${size}px`; }, letters);
        const tiles = await page.locator('article[app-map-tile]').evaluateAll(all => all.map(tile => {
          const { left, right, top } = tile.getBoundingClientRect();
          const [title, name, play] = ['h1', 'h1 span', 'a'].map(selector => tile.querySelector(selector)!);
          const button = play.getBoundingClientRect();
          const text = name.firstChild as Text;
          const lineOf = (at: number) => {
            const letter = document.createRange();
            letter.setStart(text, at);
            letter.setEnd(text, at + 1);
            return letter.getBoundingClientRect().top;
          };
          // A word is cut when one of its letters starts a line.
          const isCut = [...text.data.matchAll(/(?<=\p{L})\p{L}/gu)].some(({ index }) => lineOf(index) > lineOf(index - 1) + 5);
          return {
            name: text.data, left, right, isCut, top: Math.round(top), buttonTop: Math.round(button.top),
            hasPhoto: tile.querySelector('.photo')!.clientHeight === 80, titleFits: title.scrollWidth <= title.clientWidth, buttonFits: play.scrollWidth <= play.clientWidth && button.right <= right,
            isNameAboveButton: name.getBoundingClientRect().bottom <= button.top
          };
        }));
        const where = `week ${week}, ${width} px, letters of ${letters} px`;
        expect(tiles, where).toHaveLength(4);
        for (const { name } of tiles) names.add(name);
        // A single column for letters twice as large
        const rows = letters === 16 ? [tiles.slice(0, 2), tiles.slice(2)] : tiles.map(tile => [tile, tile]);
        for (const [one, two] of rows) {
          expect([one.top, one.buttonTop], where).toEqual([two.top, two.buttonTop]);
          expect(one.left, where).toBeCloseTo(width - two.right);
          if (one !== two) expect(two.left, where).toBeGreaterThan(one.right);
        }
        const wrong = tiles.filter(tile => !tile.hasPhoto || !tile.titleFits || !tile.buttonFits || !tile.isNameAboveButton || (letters < 40 && tile.isCut));
        expect(wrong, where).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), where).toBe(true);
      }
    }
    expect(names.size).toBe(24);
  });
}
