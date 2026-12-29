import { expect, test } from '@playwright/test';

const PAGES = ['/en/', '/fr/', '/fr/cartes', '/fr/cartes/asie', '/fr/cartes/capitales-du-monde-onu', '/fr/credits', '/fr/a-propos', '/fr/changelog', '/de/karten', '/es/mapas', '/pt/mapas'];

for (const [device, viewport] of [
  ['a computer', { width: 1440, height: 900 }],
  ['a phone', { width: 390, height: 844 }]
] as const) {
  for (const address of PAGES) {
    test(`on ${device}, ${address} loads without a jump nor a missing file`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const missing: string[] = [];
      page.on('response', response => { if (response.status() === 404) missing.push(response.url()); });
      await page.addInitScript(() => {
        const shifts: number[] = [];
        Object.assign(window, { shifts });
        new PerformanceObserver(list => shifts.push(...list.getEntries().map(entry => (entry as unknown as { value: number }).value)))
          .observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(address);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);
      // Longer than the animation of the menu
      await page.waitForTimeout(500);

      expect(missing).toEqual([]);
      const shifts = await page.evaluate(() => (window as unknown as { shifts: number[] }).shifts);
      // Above 0.1, Google says that a page is not stable: https://web.dev/articles/cls
      expect(shifts.reduce((sum, shift) => sum + shift, 0)).toBeLessThan(0.1);
    });
  }
}

test('on a computer, the menu slides when the player closes it, and stays closed', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/fr/cartes');
  const menu = page.locator('app-sidenav #side-menu-container');
  await expect(menu).toHaveCSS('animation-name', 'none');
  await expect(menu).toBeInViewport();

  await page.getByRole('button', { name: 'Fermer le menu' }).click();
  await expect(menu).not.toHaveCSS('animation-name', 'none');
  await expect(menu).not.toBeInViewport();
});

test('the header lies over the photo of a group again after a game', async ({ page }) => {
  await page.goto('/fr/cartes/asie');
  const header = page.locator('app-header #header');
  await expect(header).toHaveCSS('position', 'fixed');
  await page.locator('.game-mode').first().click();
  await expect(header).toHaveCount(0);
  await page.goBack();
  await expect(header).toHaveCSS('position', 'fixed');
});

test('the fonts of symbols are only loaded for the arrow of the maps page', async ({ page }) => {
  const symbols: string[] = [];
  page.on('request', request => {
    if (request.url().includes('symbols')) symbols.push(request.url());
  });
  for (const address of ['/fr/', '/fr/cartes/asie']) {
    await page.goto(address, { waitUntil: 'networkidle' });
    expect(symbols, address).toEqual([]);
  }
  await page.goto('/fr/cartes');
  await expect.poll(() => symbols.length).toBe(1);
});

test('the glass of the header fades in and out when the page scrolls, instead of flashing', async ({ page }) => {
  await page.goto('/fr/cartes/asie', { waitUntil: 'networkidle' });
  const glass = () => page.locator('#header').evaluate(header => {
    const { opacity, backdropFilter, transitionProperty, transitionDuration, zIndex } = getComputedStyle(header, '::before');
    return { opacity, backdropFilter, transitionProperty, transitionDuration, zIndex };
  });
  // Behind the logo and the buttons
  const look = { zIndex: '-1', backdropFilter: 'blur(20px) brightness(0.6)', transitionProperty: 'opacity', transitionDuration: '0.3s' };
  // The blur is there from the start: only its opacity changes.
  expect(await glass()).toEqual({ ...look, opacity: '0' });
  await page.evaluate(() => scrollTo(0, 1));
  await expect.poll(glass).toEqual({ ...look, opacity: '1' });
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(glass).toEqual({ ...look, opacity: '0' });
  await expect(page.locator('#header')).toHaveCSS('backdrop-filter', 'none');

  // The blur also knows what comes near, under the header, but only shows on the header.
  expect(await page.locator('#header').evaluate(header => {
    const { height, maskImage } = getComputedStyle(header, '::before');
    return { below: parseFloat(height) - header.clientHeight, cutAtTheEdge: maskImage.includes(`${header.clientHeight}px, rgba(0, 0, 0, 0) ${header.clientHeight}px`) };
  })).toEqual({ below: 60, cutAtTheEdge: true });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect((await glass()).transitionDuration).toBe('0s');
  // The line under the header, where it is not over a photo
  await page.goto('/fr/cartes');
  expect(await page.locator('#header').evaluate(header => getComputedStyle(header, '::after').transitionDuration)).toBe('0s');
});
