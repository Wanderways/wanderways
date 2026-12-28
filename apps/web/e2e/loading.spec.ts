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
    await expect.poll(async () => (await seen()).started).toBe(true);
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
