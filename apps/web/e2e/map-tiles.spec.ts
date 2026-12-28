import { expect, test } from '@playwright/test';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

for (const [language, home] of [
  ['en', 'Home'], ['fr', 'Accueil'], ['de', 'Startseite'], ['es', 'Inicio'], ['pt', 'Início']
]) {
  test(`map tiles and menu in ${language}`, async ({ page }) => {
    const names = new Set<string>();
    // The home page shows four maps, and others the weeks after: five weeks show the eighteen maps.
    for (const now of [Date.now(), Date.now() + WEEK_MS, Date.now() + 2 * WEEK_MS, Date.now() + 3 * WEEK_MS, Date.now() + 4 * WEEK_MS]) {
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

        await tile.scrollIntoViewIfNeeded();
        const picture = tile.locator('img-loader img');
        await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
      }
    }
    expect(names.size).toBe(18);
  });
}
