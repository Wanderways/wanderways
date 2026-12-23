import { expect, test } from '@playwright/test';

test('a group of maps, from the list of maps to a game', async ({ page }) => {
  await page.goto('/fr/cartes');
  await page.getByRole('navigation', { name: 'Cartes par lieu' }).getByRole('link', { name: 'France' }).click();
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
