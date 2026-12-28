import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 360, height: 640 } });

for (const [drawer, address, open, inside] of [
  ['the menu of the site', '/fr/cartes', 'Ouvrir le menu', 'Accueil'],
  ['the results', '/fr/cartes/departements-francais', 'Afficher les résultats', 'Résultats']
]) {
  test(`on a phone, ${drawer} opens over a page darkened everywhere, and closes with a tap beside it`, { tag: '@webkit' }, async ({ page }) => {
    await page.goto(address);
    const content = page.locator('app-side-menu').getByText(inside, { exact: true });
    const backdrop = page.locator('#side-menu-backdrop.shown');
    await expect(content).toBeHidden();

    await page.getByRole('button', { name: open }).click();
    await expect(content).toBeInViewport();
    await expect(backdrop).toHaveCSS('opacity', '1');
    expect(await backdrop.boundingBox()).toEqual({ x: 0, y: 0, width: 360, height: 640 });

    const isMenu = address === '/fr/cartes';
    await page.mouse.click(isMenu ? 350 : 10, 320);
    await expect(content).toBeHidden();
    await expect(backdrop).toHaveCount(0);
  });
}

for (const width of [1023, 1024, 1025]) {
  test(`the menu of the site on a window ${width} px wide`, async ({ page }) => {
    const small = width < 1024;
    await page.setViewportSize({ width, height: 768 });
    for (const address of ['/fr/cartes', '/fr/cartes/asie']) {
      await page.goto(address);
      const menu = page.locator('app-sidenav app-side-menu');
      await expect(menu).toHaveClass(small ? /fixed/ : /sticky/);
      const content = page.locator('#main-content');
      await expect.poll(async () => (await content.boundingBox())!.x).toBe(small ? 0 : 324);
      // The styles change at the same width as the code: no menu without its button, nor beside a page made for a phone.
      await expect(menu.getByText('Accueil', { exact: true })).toBeVisible({ visible: !small });
      await expect(page.getByRole('button', { name: 'Fermer le menu' })).toBeVisible({ visible: !small });
      await expect(page.getByRole('button', { name: 'Ouvrir le menu' })).toBeVisible({ visible: small });
    }
    await page.goto('/fr/cartes');
    const columns = await page.locator('app-maps-page ul').first().evaluate(list => getComputedStyle(list).gridTemplateColumns.split(' ').length);
    expect(columns === 2).toBe(small);
  });
}
