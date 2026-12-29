import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 360, height: 640 } });

for (const [drawer, address, open, inside] of [
  ['the menu of the site', '/fr/cartes', 'Ouvrir le menu', 'Accueil'],
  ['the results', '/fr/cartes/departements-francais', 'Afficher les résultats', 'Résultats']
]) {
  test(`on a phone, ${drawer} opens over a page darkened everywhere, and closes with a tap beside it`, { tag: '@webkit' }, async ({ page, browserName }) => {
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
    // Safari does not give the focus to a button that is tapped.
    if (browserName === 'chromium') await expect(page.getByRole('button', { name: open })).toBeFocused();
  });
}

for (const [drawer, address, open] of [
  ['the menu of the site', '/fr/cartes', 'Ouvrir le menu'],
  ['the results', '/fr/cartes/departements-francais', 'Afficher les résultats']
]) {
  test(`on a phone, ${drawer} can be used with the keyboard`, async ({ page }) => {
    await page.goto(address);
    const button = page.getByRole('button', { name: open });
    const drawerContent = page.locator('#side-menu-container');
    const hasFocus = () => drawerContent.evaluate(element => element.contains(document.activeElement));
    await button.focus();
    await page.keyboard.press('Enter');
    await expect.poll(hasFocus).toBe(true);
    // More than the number of things inside, both ways
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let i = 0; i < 15; i++) {
        await page.keyboard.press(key);
        expect(await hasFocus(), `${key} ${i + 1}`).toBe(true);
      }
    }
    await page.keyboard.press('Escape');
    await expect(drawerContent).toBeHidden();
    await expect(button).toBeFocused();
  });
}

test('on a phone, giving up from the results moves the focus to the question, then back or to the end screen', async ({ page }) => {
  await page.goto('/fr/cartes/departements-francais');
  await page.getByRole('textbox').pressSequentially('ain');
  await page.getByRole('button', { name: 'Afficher les résultats' }).click();
  const giveUp = page.locator('#give-up');
  await giveUp.click();
  await expect(page.getByRole('button', { name: 'Continuer' })).toBeFocused();
  // Escape closes the question, not the drawer behind it.
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(giveUp).toBeFocused();

  await page.keyboard.press('Enter');
  await page.getByRole('dialog').getByRole('button', { name: 'Abandonner' }).click();
  await expect(page.locator('#play-again')).toBeFocused();
  await page.locator('#see-map').press('Enter');
  await expect(page.locator('#play-again-from-map')).toBeFocused();
});

test('in a game, the field takes the focus again after the question if the drawer is gone, not if it is still open', async ({ page }) => {
  await page.goto('/fr/cartes/france');
  await page.getByRole('link', { name: 'Contre-la-montre' }).click();
  const field = page.getByRole('textbox');
  await field.pressSequentially('ain');
  await page.getByRole('button', { name: 'Afficher les résultats' }).click();

  // The question of the browser's back button, over the drawer
  await page.goBack();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(field).not.toBeFocused();

  // A tablet turned, or a window made larger: the results are beside the game.
  await page.setViewportSize({ width: 1180, height: 800 });
  await page.locator('#give-up').click();
  await page.getByRole('button', { name: 'Continuer' }).click();
  await expect(field).toBeFocused();
});

test('the menu of the site keeps the focus only once it is over the page', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/fr/cartes');
  const menu = page.locator('#side-menu-container');
  const hasFocus = () => menu.evaluate(element => element.contains(document.activeElement));
  await menu.getByRole('link').last().focus();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveClass(/slide-sidemenu-show/);
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  expect(await hasFocus()).toBe(false);

  await page.setViewportSize({ width: 800, height: 900 });
  await expect.poll(hasFocus).toBe(true);
  await page.keyboard.press('Escape');
  await expect(menu).toBeHidden();
});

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
