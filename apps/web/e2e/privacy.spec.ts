import { expect, test } from '@playwright/test';

test('only the best results are kept, in every language, until the player erases them', { tag: '@webkit' }, async ({ page, context }) => {
  const field = page.getByRole('textbox');
  const best = page.locator('#end-screen-best');
  const giveUp = async () => {
    await page.locator('#give-up').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Abandonner' }).click();
  };

  await page.goto('/fr/cartes/departements-francais');
  await field.pressSequentially('ain');
  await giveUp();
  await expect(best).toHaveText('Premier résultat sur cette carte : à vous de le battre !');
  await page.locator('#play-again').click();
  for (const name of ['ain', 'cantal']) await field.pressSequentially(name);
  await giveUp();
  await expect(best).toHaveText(/^Nouveau record ! Avant : 1 \/ 101 · 00:\d\d\s*$/);
  await page.locator('#play-again').click();
  await field.pressSequentially('ain');
  await giveUp();
  await expect(best).toHaveText(/^Votre meilleur résultat : 2 \/ 101 · 00:\d\d\s*$/);

  await page.goto('/en/maps/france');
  await expect(page.locator('.best-result')).toHaveText(/^Your best result: 2 \/ 101 · 00:\d\d\s*$/);
  expect(await page.evaluate(() => [Object.keys(localStorage), sessionStorage.length])).toEqual([['wanderways.best-results'], 0]);
  expect(await context.cookies()).toEqual([]);

  await page.goto('/fr/a-propos');
  await page.getByRole('button', { name: 'Effacer mes meilleurs résultats' }).click();
  await expect(page.getByText('Vos meilleurs résultats sont effacés.')).toBeVisible();
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  await page.goto('/fr/cartes/france');
  await expect(page.getByRole('link', { name: 'Contre-la-montre' })).toBeVisible();
  await expect(page.locator('.best-result')).toHaveCount(0);
});

test('the site calls no other server and stores nothing before the end of a game', async ({ page, context, baseURL }) => {
  const others: string[] = [];
  page.on('request', request => {
    if (!request.url().startsWith(baseURL!) && !request.url().startsWith('data:')) others.push(request.url());
  });

  for (const address of ['/fr/', '/fr/cartes', '/fr/credits', '/fr/a-propos', '/fr/changelog', '/fr/cartes/departements-francais']) {
    await page.goto(address, { waitUntil: 'networkidle' });
  }
  await page.getByRole('textbox').pressSequentially('ain');
  await expect(page.locator('#map-container .found')).toHaveCount(1);

  expect(others).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});
