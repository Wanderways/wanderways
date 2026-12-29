import { AxeBuilder } from '@axe-core/playwright';
import { expect, Page, test } from '@playwright/test';

const PAGES = ['/fr/', '/fr/cartes', '/fr/cartes/asie', '/fr/cartes/departements-francais', '/fr/credits', '/fr/a-propos', '/fr/changelog'];

/** What axe finds on the page as it is displayed. */
async function problemsOf(page: Page): Promise<string[]> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  return violations.flatMap(({ id, impact, nodes }) => nodes.map(({ target }) => `${id} (${impact}): ${target.join(' ')}`));
}

for (const [device, viewport] of [['a computer', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844 }]] as const) {
  for (const address of PAGES) {
    test(`on ${device}, ${address} can be used with a screen reader`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(address);
      await page.waitForLoadState('networkidle');
      expect(await problemsOf(page)).toEqual([]);
    });
  }
}

test('the texts of every tile of the home page are readable', async ({ page }) => {
  for (let week = 0; week < 5; week++) {
    await page.clock.setFixedTime(Date.parse('2026-12-28T12:00:00Z') + week * 7 * 24 * 60 * 60 * 1000);
    await page.goto('/fr/', { waitUntil: 'networkidle' });
    expect(await problemsOf(page), `week ${week}`).toEqual([]);
  }
});

test('on a phone, the open menu can be used with a screen reader', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/fr/cartes');
  await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
  await expect(page.locator('#side-menu-backdrop')).toHaveCSS('opacity', '1');
  expect(await problemsOf(page)).toEqual([]);
});

for (const [device, viewport] of [['a computer', { width: 1440, height: 900 }], ['a phone', { width: 390, height: 844 }]] as const) {
  test(`on ${device}, giving up a game can be done with a screen reader`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/fr/cartes/departements-francais');
    await page.getByRole('textbox').pressSequentially('ain');
    if (device === 'a phone') await page.getByRole('button', { name: 'Afficher les résultats' }).click();
    await page.locator('#give-up').click();
    const dialog = page.getByRole('dialog');
    for (const step of ['Êtes-vous sûr', 'Vous avez abandonné']) {
      await expect(dialog).toContainText(step);
      await expect(dialog.locator('> *').first()).toHaveCSS('opacity', '1');
      expect(await problemsOf(page), step).toEqual([]);
      if (step === 'Êtes-vous sûr') await dialog.getByRole('button', { name: 'Abandonner' }).click();
    }
  });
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
  await menu.getByRole('link', { name: 'Changelog' }).click();
  await expect(page).toHaveURL('/fr/changelog');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Changelog');
});

test('on a computer, the closed menu cannot be reached with the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/fr/cartes');
  await page.getByRole('button', { name: 'Fermer le menu' }).click();
  await expect(page.locator('#side-menu-container')).toBeHidden();
  await page.getByRole('button', { name: 'Ouvrir le menu' }).focus();
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#side-menu-container :focus')).toHaveCount(0);

  await page.getByRole('button', { name: 'Ouvrir le menu' }).click();
  await expect(page.getByRole('navigation').getByRole('link', { name: 'Accueil' })).toBeVisible();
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
