import { expect, test } from '@playwright/test';

test('a group of maps, from the list of maps to a game', { tag: '@webkit' }, async ({ page }) => {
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
  test(`on a ${device}, only the photo ${photo} and the tiny one are loaded at the top of the page of a place`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const photos: string[] = [];
    page.on('request', request => { if (request.url().includes('/thumbnails/')) photos.push(new URL(request.url()).pathname); });
    await page.goto('/fr/cartes/asie');
    await expect(page.locator('#map-container')).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect([...new Set(photos)].sort()).toEqual([photo, 'XS.webp'].map(name => `/assets/thumbnails/ASIA_COUNTRIES_UN/${name}`));
  });
}

for (const [device, viewport, address, selector, real] of [
  ['computer', { width: 1280, height: 800 }, '/fr/cartes/asie', '.banner', /\/X?L\.webp$/],
  ['phone', { width: 390, height: 844 }, '/fr/cartes/asie', '.banner', /\/X?L\.webp$/],
  ['computer', { width: 1280, height: 800 }, '/fr/cartes', 'app-maps-page img[src$="/ASIA.webp"]', /map-groups\/[A-Z_]+\.webp$/],
  ['computer', { width: 1280, height: 800 }, '/fr/', '.map-cards article:first-child .photo', /\/[SM]\.webp$/],
  ['phone', { width: 390, height: 844 }, '/fr/', '.map-cards article:first-child .photo', /\/[SM]\.webp$/]
] as const) {
  test(`on ${address}, on a ${device}, a tiny photo shows while the real one is loading`, async ({ page }) => {
    await page.setViewportSize(viewport);
    // The tiles of the home page change every week, and some photos have few colours: always the same week.
    await page.clock.setFixedTime(new Date('2026-12-28T12:00:00Z'));
    // The real photo never comes.
    await page.route(real, () => undefined);
    await page.goto(address, { waitUntil: 'commit' });
    const photo = page.locator(selector);
    await expect(photo).toBeVisible();
    // The colours of a photo: many of them, where an empty place has only one or a plain shade.
    const colours = async () => page.evaluate(async data => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
      const canvas = new OffscreenCanvas(16, 16).getContext('2d')!;
      canvas.drawImage(image, 0, 0, image.width, image.height / 3, 0, 0, 16, 16);
      const pixels = canvas.getImageData(0, 0, 16, 16).data;
      return new Set(Array.from({ length: 256 }, (_, i) => pixels.slice(i * 4, i * 4 + 3).map(value => value >> 3).join())).size;
    }, (await photo.screenshot({ animations: 'disabled', timeout: 3_000 })).toString('base64'));
    // The site redraws the page when it starts, sometimes during the picture.
    await expect(async () => expect(await colours()).toBeGreaterThan(20)).toPass({ timeout: 15_000 });
  });
}

test('every place of the maps page has its tiny photo', async ({ page }) => {
  await page.goto('/fr/cartes');
  const photos = page.locator('app-maps-page img');
  await expect(photos).not.toHaveCount(0);
  for (const photo of await photos.all()) await expect(photo).toHaveCSS('background-image', /^url\("data:image\/webp/);
});
