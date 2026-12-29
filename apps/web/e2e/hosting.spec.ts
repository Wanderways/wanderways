import { expect, test } from '@playwright/test';

test.describe('in a German browser', () => {
  test.use({ locale: 'de-DE' });

  test('the root leads to the site in German', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/de\/$/);
  });
});

test.describe('in a language the site does not have', () => {
  test.use({ locale: 'it-IT' });

  test('the root leads to the site in English', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/en\/$/);
  });
});

for (const address of [
  '/fr/cartes', '/fr/credits', '/fr/a-propos', '/fr/changelog', '/pt/changelog', '/de/ueber', '/fr/cartes/departements-francais', '/fr/cartes/regions-francaises', '/en/maps/world-capitals-un',
  '/de/karten/franzoesische-departements', '/es/creditos', '/pt/mapas/prefeituras-japao',
  '/fr/cartes/france', '/en/maps/world', '/pt/mapas/japao'
]) {
  test(`${address} can be opened directly`, async ({ request }) => {
    expect((await request.get(address)).status()).toBe(200);
  });
}

test('an unknown map leads to the list of maps', async ({ page }) => {
  const response = await page.goto('/fr/cartes/atlantide');
  expect(response?.status()).toBe(404);
  await expect(page).toHaveURL(/\/fr\/cartes$/);
});

// A game shows neither the header nor the menu: the language is chosen before, on the page of the place.
test('changing the language keeps the place', async ({ page }) => {
  await page.goto('/fr/cartes');
  await page.getByRole('link', { name: 'Japon' }).click();
  await expect(page).toHaveURL(/\/fr\/cartes\/japon$/);

  await page.locator('app-language-selector button[aria-expanded]').click();
  await expect(page.locator('app-language-selector a').filter({ hasText: 'de' })).toHaveAttribute('href', '/de/karten/japan');
});
