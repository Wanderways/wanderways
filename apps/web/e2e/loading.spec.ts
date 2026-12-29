import { expect, test } from '@playwright/test';

const PAGES = [
  ['/fr/', '.map-cards article'],
  ['/fr/cartes', 'app-maps-page li'],
  ['/fr/cartes/asie', '#map-container path'],
  ['/fr/cartes/pays-du-monde-onu', '#map-container path'],
  ['/fr/credits', 'app-credits .flags li']
] as const;

for (const [address, content] of PAGES) {
  test(`${address} keeps its content when the site starts, without waiting for its data`, { tag: '@webkit' }, async ({ page }) => {
    // The data never come: the site can only use what is written in the page.
    await page.route(/\.json$/, () => undefined);
    await page.addInitScript(selector => {
      const seen = { shown: false, emptyFrames: 0, started: false };
      Object.assign(window, { seen });
      new MutationObserver(changes => {
        seen.started ||= changes.some(({ target, removedNodes }) => target.nodeName === 'APP-ROOT' && removedNodes.length > 0);
      }).observe(document, { childList: true, subtree: true });
      const look = () => {
        const isThere = document.querySelector(selector) !== null;
        seen.shown ||= isThere;
        if (seen.shown && !isThere) seen.emptyFrames++;
        requestAnimationFrame(look);
      };
      requestAnimationFrame(look);
    }, content);
    await page.goto(address);
    const seen = () => page.evaluate(() => (window as unknown as { seen: { shown: boolean; emptyFrames: number; started: boolean } }).seen);
    // On a busy computer, the browser may draw nothing for a while: the content must have been seen on a frame.
    await expect.poll(seen).toMatchObject({ shown: true, started: true });
    await page.waitForTimeout(300);
    expect(await seen()).toEqual({ shown: true, emptyFrames: 0, started: true });
  });
}

test('from the maps to a place, the frame of the map comes before its data, and tells that a slow map is loading', async ({ page }) => {
  await page.goto('/fr/cartes');
  const { promise: asked, resolve: send } = Promise.withResolvers<void>();
  // Neither the outline nor the territories
  await page.route(/(asia-un\.svg|maps\/[^/]+)\.json$/, async route => {
    await asked;
    await route.continue();
  });
  await page.getByRole('link', { name: 'Asie' }).click();
  const map = page.locator('app-map-generic');
  await expect(map.getByRole('status')).toHaveText('Chargement de la carte…');
  const { height } = (await map.boundingBox())!;

  send();
  await expect(map.locator('#map-container')).toBeVisible();
  await expect(map.getByRole('status')).toHaveText('');
  expect((await map.boundingBox())!.height).toBe(height);
});

for (const width of [390, 1023]) {
  test(`on a window ${width} px wide, the page has its whole width and its header before the site starts`, { tag: '@webkit' }, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const look = () => page.evaluate(() => ['#main-content', '#header button', '#header .logo-and-title', 'app-side-menu'].map(selector => {
      const element = document.querySelector(selector)!;
      const { x, y, width: size } = element.getBoundingClientRect();
      return { selector, x, y, size, visibility: getComputedStyle(element).visibility };
    }));
    for (const address of ['/fr/', '/fr/cartes', '/fr/cartes/asie']) {
      // The site never starts: the page is only what was generated in advance.
      await page.route(/\.js$/, () => undefined);
      await page.goto(address, { waitUntil: 'commit' });
      await expect(page.locator('#header button'), address).toBeVisible();
      await page.waitForFunction(() => document.readyState !== 'loading');
      const before = await look();
      expect(before[0], address).toMatchObject({ x: 0, size: width });

      await page.unroute(/\.js$/);
      await page.goto(address, { waitUntil: 'networkidle' });
      // Only written by the site once started, on this width
      await expect(page.locator('app-side-menu'), address).toHaveClass(/fixed/);
      expect(await look(), address).toEqual(before);
    }
  });
}

test('on a large screen, the menu is there before the site starts', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 844 });
  await page.route(/\.js$/, () => undefined);
  await page.goto('/fr/', { waitUntil: 'commit' });
  await expect(page.locator('#side-menu-container')).toBeVisible();
  await expect(page.locator('#header button')).toBeHidden();
});

for (const width of [390, 1440]) {
  test(`on a window ${width} px wide, a tiny world is on the home page until the real one takes its exact place`, { tag: '@webkit' }, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    const { promise: asked, resolve: send } = Promise.withResolvers<void>();
    await page.route(/\/world\.webp$/, async route => {
      await asked;
      await route.continue();
    });
    await page.goto('/fr/', { waitUntil: 'commit' });
    const worlds = page.locator('#home-rotating-maps img');
    await expect(worlds).toHaveCount(3);
    for (const world of await worlds.all()) await expect(world).toHaveCSS('background-image', /^url\("data:image\/webp/);
    const places = () => worlds.evaluateAll(all => all.map(world => [world.offsetLeft, world.clientWidth, world.clientHeight]));
    const before = await places();
    expect(before[0][1]).toBe(Math.min(1024, 2 * width));

    send();
    await expect(worlds.first()).toHaveCSS('background-image', 'none');
    expect(await worlds.first().evaluate((world: HTMLImageElement) => world.naturalWidth)).toBe(1024);
    expect(await places()).toEqual(before);
  });
}

const OFFLINE = /(asia-un\.svg|maps\/[^/]+)\.json$/;
const NOT_LOADED = "La carte n'a pas pu être chargée.";

test('when the network comes back, trying again brings the map of a place with its countries', async ({ page }) => {
  await page.goto('/fr/cartes');
  // Neither the outline nor the territories
  await page.route(OFFLINE, route => route.abort());
  await page.getByRole('link', { name: 'Asie' }).click();
  const map = page.locator('app-map-generic');
  await expect(map.getByRole('status')).toHaveText(NOT_LOADED);

  await page.unroute(OFFLINE);
  await map.getByRole('button', { name: 'Réessayer' }).click();
  await expect(map.locator('#map-container')).toBeVisible();
  await expect(map.getByRole('status')).toHaveText('');
  // The countries around Asia are only told apart once the territories are there.
  await expect(map.locator('.neutral').first()).toBeAttached();
  await map.locator('#MN').click();
  await expect(page.locator('app-territory-line')).toContainText('Mongolie');
});

for (const [device, viewport] of [['a computer', { width: 1440, height: 900 }], ['a phone', { width: 360, height: 640 }]] as const) {
  test(`in a game on ${device}, trying again to load the map leaves the player ready to type`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/fr/cartes');
    await page.route(/asia-un\.svg\.json$/, route => route.abort());
    await page.getByRole('link', { name: 'Asie' }).click();
    await page.getByRole('link', { name: 'Contre-la-montre' }).click();
    const [map, field] = [page.locator('app-map-generic'), page.getByRole('textbox')];
    await expect(field).toBeFocused();
    await expect(map.getByRole('status')).toHaveText(NOT_LOADED);

    // Once with the mouse, still without network, then with the keyboard
    await map.getByRole('button', { name: 'Réessayer' }).click();
    await expect(field).toBeFocused();
    await expect(map.getByRole('status')).toHaveText(NOT_LOADED);
    await page.unroute(/asia-un\.svg\.json$/);
    await map.getByRole('button', { name: 'Réessayer' }).press('Enter');
    await expect(map.locator('#map-container')).toBeVisible();
    await expect(field).toBeFocused();
  });
}

const LISTS = /maps\/[^/]+\.json$/;

test('a map whose countries cannot be loaded says so instead of showing a map that does not react', async ({ page }) => {
  await page.goto('/fr/cartes');
  await page.route(LISTS, route => route.abort());
  await page.getByRole('link', { name: 'Europe' }).click();
  const map = page.locator('app-map-generic');
  const again = map.getByRole('button', { name: 'Réessayer' });
  await expect(map.getByRole('status')).toHaveText(NOT_LOADED);
  await expect(map.locator('#map-container')).toHaveCount(0);
  // Still without network
  await again.press('Enter');
  await expect(map.getByRole('status')).toHaveText(NOT_LOADED);
  await expect(again).toBeFocused();

  await page.unroute(LISTS);
  await again.click();
  await expect(map.getByRole('status')).toHaveText('');
  await map.locator('#DE').click();
  await expect(page.locator('app-territory-line')).toContainText('Allemagne');

  // The outline is the same, but not the countries.
  await page.route(LISTS, route => route.abort());
  await page.getByRole('button', { name: 'Espace Schengen', exact: true }).click();
  await expect(map.getByRole('status')).toHaveText(NOT_LOADED);
  await page.unroute(LISTS);
  await again.click();
  await expect(map.locator('#IE')).toHaveClass(/neutral/);
  // Placed again in its frame
  await expect(map.locator('#scaled-map-container')).toHaveAttribute('transform', /./);
});

for (const [device, viewport] of [['a computer', { width: 1440, height: 900 }], ['a phone', { width: 360, height: 640 }]] as const) {
  test(`on ${device}, a game whose map cannot be loaded says so, and starts once it is there`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/fr/cartes');
    await page.route(LISTS, route => route.abort());
    await page.getByRole('link', { name: 'Asie' }).click();
    await page.getByRole('link', { name: 'Contre-la-montre' }).click();
    const map = page.locator('app-map-generic');
    await expect(page).toHaveURL('/fr/cartes/pays-d-asie-onu');
    await expect(map.getByRole('status')).toHaveText(NOT_LOADED);

    await page.unroute(LISTS);
    await map.getByRole('button', { name: 'Réessayer' }).press('Enter');
    const field = page.getByRole('textbox');
    await expect(field).toBeFocused();
    await expect(map.locator('#map-container')).toBeVisible();
    await field.pressSequentially('Mongolie');
    await expect(page.locator('#current-found')).toHaveText('1');
  });
}

const FLAGS = /\/assets\/flags\/.*\.(svg|webp)$/;

for (const [address, selector, width] of [
  ['/fr/', '.map-cards h1', 1440], ['/fr/', '.map-cards h1', 390],
  ['/fr/cartes/japon', '.hero h1', 1440], ['/fr/cartes/japon', '.hero h1', 390]
] as const) {
  test(`${address}, ${width} px wide, does not move when its flags come`, { tag: '@webkit' }, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    const { promise: asked, resolve: send } = Promise.withResolvers<void>();
    await page.route(FLAGS, async route => {
      await asked;
      await route.continue();
    });
    await page.goto(address, { waitUntil: 'commit' });
    // The site has started: it writes its own page over the generated one.
    await expect(page.locator('.generated')).toHaveCount(0);
    // Not `document.fonts.ready`: in WebKit, it waits for the whole page, so for the flags too.
    await expect.poll(() => page.evaluate(() => {
      const states = [...document.fonts].map(({ status }) => status);
      return states.includes('loaded') && !states.includes('loading');
    })).toBe(true);
    // The text itself: its block can stay in place while the words move.
    const places = () => page.locator(selector).evaluateAll(all => all.map(element => {
      const text = document.createRange();
      text.selectNodeContents(element.querySelector('span') ?? element);
      const { x, y, width: size, height } = text.getBoundingClientRect();
      return { x, y, size, height };
    }));
    const before = await places();
    expect(before.length).toBeGreaterThan(0);

    send();
    await expect.poll(() => page.locator('h1 img, img.flag').evaluateAll(all =>
      all.length > 0 && all.every(flag => (flag as HTMLImageElement).naturalWidth > 0))).toBe(true);
    expect(await places()).toEqual(before);
  });
}

test('the flags of the languages are in the page, without any request', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', request => { if (/\/flags\//.test(request.url())) asked.push(request.url()); });
  await page.goto('/fr/credits');
  await page.locator('app-language-selector button[aria-expanded]').click();
  const flags = page.locator('app-language-selector img');
  await expect(flags).toHaveCount(5);
  for (const flag of await flags.all()) await expect(flag).toHaveAttribute('src', /^data:image\/webp/);
  expect(asked.filter(url => /\/(us|fr|de|es|pt)\.(svg|webp)$/.test(url))).toEqual([]);
});

test('in a game, the flags come after the map, and once only', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', request => asked.push(new URL(request.url()).pathname));
  await page.goto('/fr/cartes/pays-d-asie-onu');
  const flags = () => asked.filter(path => path.startsWith('/assets/flags/light/'));
  await expect.poll(() => flags().length).toBe(48);
  expect(asked.findIndex(path => path.includes('/outlines/'))).toBeLessThan(asked.indexOf(flags()[0]));

  await page.getByRole('textbox').pressSequentially('Mongolie');
  const flag = page.locator('app-territory-line .flag');
  await expect(flag).toHaveAttribute('src', '/assets/flags/light/mn.webp');
  await expect.poll(() => flag.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(96);
  expect(flags().length).toBe(48);
});

test('the name of a territory does not move when its flag comes, whatever its shape', async ({ page }) => {
  const { promise: asked, resolve: send } = Promise.withResolvers<void>();
  await page.route(FLAGS, async route => {
    await asked;
    await route.continue();
  });
  // The page is only loaded once the flags of the map are there.
  await page.goto('/fr/cartes/departements-francais', { waitUntil: 'commit' });
  await expect(page.locator('.generated')).toHaveCount(0);
  // Its flag is a square.
  await page.getByRole('textbox').pressSequentially('Paris');
  const name = page.locator('app-territory-line strong');
  await expect(name).toHaveText('Paris');
  await expect(page.locator('app-territory-line')).toHaveCSS('opacity', '1');
  const before = await name.boundingBox();

  send();
  await expect.poll(() => page.locator('app-territory-line .flag').evaluate((flag: HTMLImageElement) => flag.naturalWidth)).toBe(72);
  expect(await name.boundingBox()).toEqual(before);
  // Its exact shape: no gap around it, and its corners are rounded.
  const { width, height } = (await page.locator('app-territory-line .flag').boundingBox())!;
  expect(width).toBeCloseTo(height);
});

test('a region has no flag: none is asked for, and no space is kept for it', async ({ page }) => {
  const asked: string[] = [];
  page.on('request', request => { if (/\/flags\//.test(request.url())) asked.push(request.url()); });
  await page.goto('/fr/cartes/regions-francaises');
  await expect(page.locator('.generated')).toHaveCount(0);
  await page.getByRole('textbox').pressSequentially('Bretagne');
  await expect(page.locator('app-territory-line strong')).toHaveText('Bretagne');
  await expect(page.locator('app-territory-line .flag')).toHaveCount(0);
  expect(asked).toEqual([]);
});
