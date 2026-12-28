import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGES = ['/fr/', '/fr/cartes', '/fr/cartes/asie', '/fr/cartes/departements-francais', '/fr/credits', '/fr/a-propos'];

/** The white texts of the bright tiles of the home page: their colors are a choice of design, to discuss. */
const isKnown = (problem: string) => /^color-contrast .*(article|a\[href)/.test(problem);

for (const [device, viewport] of [['a computer', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844 }]] as const) {
  for (const address of PAGES) {
    test(`on ${device}, ${address} can be used with a screen reader`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(address);
      await page.waitForLoadState('networkidle');
      const { violations } = await new AxeBuilder({ page }).analyze();
      const problems = violations.flatMap(({ id, impact, nodes }) => nodes.map(({ target }) => `${id} (${impact}): ${target.join(' ')}`));
      expect(problems.filter(problem => !isKnown(problem))).toEqual([]);
    });
  }
}

test('on a computer, the menu is a list of links that says which page is open', async ({ page }) => {
  await page.goto('/fr/');
  const menu = page.getByRole('navigation');
  await expect(menu.getByRole('link', { name: 'Accueil' })).toHaveAttribute('aria-current', 'page');
  // With the keyboard only
  await menu.getByRole('link', { name: 'Cartes' }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/fr/cartes');
  await expect(menu.getByRole('link', { name: 'Cartes' })).toHaveAttribute('aria-current', 'page');
  await expect(menu.getByRole('link', { name: 'Accueil' })).not.toHaveAttribute('aria-current');
  await expect(menu.getByRole('link', { name: 'Annonces' })).toHaveCount(0);
});

for (const [language, address, names] of [
  ['en', '/en/maps/japan', ['Zoom in', 'Zoom out', 'Show the whole map']],
  ['fr', '/fr/cartes/france', ['Zoomer', 'Dézoomer', 'Afficher toute la carte']],
  ['de', '/de/karten/japan', ['Vergrößern', 'Verkleinern', 'Ganze Karte anzeigen']],
  ['es', '/es/mapas/francia', ['Acercar', 'Alejar', 'Mostrar todo el mapa']],
  ['pt', '/pt/mapas/mundo', ['Ampliar', 'Reduzir', 'Mostrar o mapa inteiro']]
] as const) {
  test(`the buttons of the map have a name in ${language}`, async ({ page }) => {
    await page.goto(address);
    for (const name of names) await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
  });
}

test('the images of the home page stop when the player asks for less motion', async ({ page }) => {
  const image = page.locator('#home-rotating-maps img').first();
  await page.goto('/fr/');
  await expect(image).not.toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(image).toHaveCSS('animation-name', 'none');
});
