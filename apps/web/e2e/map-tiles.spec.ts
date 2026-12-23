import { expect, test } from '@playwright/test';

for (const [language, maps, home] of [
  ['en', 'maps', 'Home'], ['fr', 'cartes', 'Accueil'], ['de', 'karten', 'Startseite'], ['es', 'mapas', 'Inicio'], ['pt', 'mapas', 'Início']
]) {
  test(`map tiles and menu in ${language}`, async ({ page }) => {
    await page.goto(`/${language}/${maps}`);
    await expect(page.getByText(home, { exact: true })).toBeVisible();

    const tiles = page.locator('article[app-map-tile]');
    await expect(tiles).toHaveCount(8);
    for (const tile of await tiles.all()) {
      const name = tile.locator('h1 span');
      expect(await name.evaluate(element => element.scrollWidth <= element.clientWidth), await name.innerText()).toBe(true);
      expect((await name.boundingBox())!.height, await name.innerText()).toBeLessThanOrEqual(45);

      await tile.scrollIntoViewIfNeeded();
      const picture = tile.locator('img-loader img');
      await expect.poll(() => picture.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    }
  });
}
