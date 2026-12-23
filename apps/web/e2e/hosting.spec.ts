import { expect, test } from '@playwright/test';

test.describe('in a German browser', () => {
  test.use({ locale: 'de-DE' });

  test('the root leads to the site in German', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/de-DE\/$/);
  });
});

test.describe('in a language the site does not have', () => {
  test.use({ locale: 'it-IT' });

  test('the root leads to the site in English', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/en-US\/$/);
  });
});

for (const address of ['maps', 'credits', 'sightseeing', 'game/time-trial?mapId=JAPAN_PREFECTURES']) {
  test(`/${address} can be opened directly`, async ({ request }) => {
    expect((await request.get(`/fr-FR/${address}`)).status()).toBe(200);
  });
}
