import { expect, test } from '@playwright/test';

test('the site calls no other server and stores nothing', async ({ page, context, baseURL }) => {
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
