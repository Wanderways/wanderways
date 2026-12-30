import { expect, test } from '@playwright/test';

test('only the results are kept, in every language, until the player erases them', { tag: '@webkit' }, async ({ page, context }) => {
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

  // Above, too few departments were found for a game given up to count.
  await page.goto('/fr/cartes/regions-francaises');
  for (const names of [['bretagne', 'corse', 'normandie', 'occitanie'], ['corse', 'normandie', 'occitanie', 'grand est']]) {
    for (const name of names) await field.pressSequentially(name);
    await giveUp();
    await expect(best).toBeVisible();
    if (names[0] === 'bretagne') await page.locator('#play-again').click();
  }
  const rows = page.locator('app-end-screen tbody tr');
  await expect(rows.filter({ hasText: 'Bretagne' })).toHaveText(/1 \/ 2\s*Manqué/);
  await expect(rows.filter({ hasText: 'Corse' })).toHaveText(/2 \/ 2\s*Trouvé/);
  expect(await page.evaluate(() => Object.keys(localStorage).sort())).toEqual(['wanderways.best-results', 'wanderways.consistency']);

  await page.goto('/fr/a-propos');
  await page.getByRole('button', { name: 'Effacer mes résultats' }).click();
  await expect(page.getByText('Vos résultats sont effacés.')).toBeVisible();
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
