import { expect, test } from '@playwright/test';

test('a group of maps, from the list of maps to a game', async ({ page }) => {
  await page.goto('/fr/cartes');
  await page.getByRole('link', { name: 'France' }).click();
  await expect(page).toHaveURL('/fr/cartes/france');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('France');

  await page.getByRole('button', { name: 'Chefs-lieux des départements français' }).click();
  await expect(page.getByText('INSEE, Code officiel géographique')).toBeVisible();
  await page.locator('#FR-23').click();
  await expect(page.getByText('Guéret')).toBeVisible();

  await page.getByRole('link', { name: 'Contre-la-montre' }).click();
  await expect(page).toHaveURL('/fr/cartes/chefs-lieux-departements-francais');
  await expect(page.getByRole('textbox', { name: 'Votre réponse' })).toBeVisible();
});

for (const [language, address, name] of [
  ['en', '/en/maps/world', 'World'], ['de', '/de/karten/japan', 'Japan'], ['es', '/es/mapas/francia', 'Francia'], ['pt', '/pt/mapas/mundo', 'Mundo']
]) {
  test(`a group of maps in ${language}`, async ({ page }) => {
    await page.goto(address);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
    await expect(page.locator('.banner')).toHaveCSS('background-image', /thumbnails/);
  });
}

for (const [device, viewport] of [['computer', { width: 1512, height: 982 }], ['phone', { width: 360, height: 640 }]] as const) {
  test(`exploring a map on a ${device}, the line of a territory stays until it is closed, away from the zoom buttons`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/fr/cartes/france');
    await page.locator('[id="FR-23"]').click();
    const line = page.locator('app-territory-line');
    await expect(line).toContainText('Creuse');
    const [box, buttons] = [(await line.boundingBox())!, (await page.locator('#map-control-container').boundingBox())!];
    expect(buttons.y + buttons.height <= box.y || buttons.x >= box.x + box.width).toBe(true);

    await line.getByRole('button', { name: 'Fermer' }).click();
    await expect(line).toBeHidden();
  });
}

for (const [device, viewport, photo] of [
  ['computer', { width: 1280, height: 800 }, 'XL.webp'], ['phone', { width: 390, height: 844 }, 'L.webp']
] as const) {
  test(`on a ${device}, only the photo ${photo} is loaded at the top of the page of a place`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const photos: string[] = [];
    page.on('request', request => { if (request.url().includes('/thumbnails/')) photos.push(new URL(request.url()).pathname); });
    await page.goto('/fr/cartes/asie');
    await expect(page.locator('#map-container')).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect([...new Set(photos)]).toEqual([`/assets/thumbnails/ASIA_COUNTRIES_UN/${photo}`]);
  });
}
