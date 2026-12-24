import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 360, height: 640 } });

for (const [drawer, address, open, inside] of [
  ['the menu of the site', '/fr/cartes', 'Ouvrir le menu', 'Accueil'],
  ['the results', '/fr/cartes/departements-francais', 'Afficher les résultats', 'Résultats']
]) {
  test(`on a phone, ${drawer} opens over a page darkened everywhere, and closes with a tap beside it`, async ({ page }) => {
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
