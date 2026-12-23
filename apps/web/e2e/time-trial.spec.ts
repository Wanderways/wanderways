import { expect, Page, test } from '@playwright/test';

const DEPARTMENTS = '/fr/cartes/departements-francais';

const field = (page: Page) => page.getByRole('textbox', { name: 'Votre réponse' });
const endScreen = (page: Page) => page.getByRole('dialog', { name: /Victoire|Pas cette fois/ });

async function enter(page: Page, answer: string) {
  await field(page).fill('');
  await field(page).pressSequentially(answer);
}

test('from the home page to victory', async ({ page, request }) => {
  test.slow(); // 101 answers, typed letter by letter
  const { territories } = await (await request.get('/assets/geo-data/fr/maps/departements-francais.json')).json();

  await page.goto('/fr/');
  await page.getByText('Cartes', { exact: true }).click();
  const departments = page.getByText('Départements français', { exact: true });
  await page.getByRole('article').filter({ has: departments }).getByText('Jouer').click();
  await expect(field(page)).toBeFocused();
  for (const { answers } of territories) await enter(page, answers[0]);

  await expect(endScreen(page)).toContainText('Victoire !');
  await expect(endScreen(page)).toContainText('101 / 101');
  await expect(endScreen(page)).not.toContainText('Manqué');
  await expect(page.locator('#map-container .found')).toHaveCount(territories.length);
});

test('giving up, exploring the map, then playing again', async ({ page }) => {
  await page.goto(DEPARTMENTS);
  await enter(page, 'ain');
  await page.getByRole('button', { name: 'Abandonner' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Abandonner' }).click();

  await expect(endScreen(page)).toContainText('Vous avez abandonné.');
  await expect(endScreen(page)).toContainText('1 / 101');
  await endScreen(page).getByRole('button', { name: 'Voir la carte' }).click();

  await page.locator('[id="FR-15"]').click();
  await expect(page.getByText('Aurillac')).toBeVisible();

  await page.getByRole('button', { name: 'Recommencer' }).click();
  await expect(field(page)).toBeFocused();
  await expect(page.getByText('Aurillac')).toBeHidden();
});

test('the list shows the last territory found', async ({ page }) => {
  await page.goto(DEPARTMENTS);
  await enter(page, 'lozere');
  const row = page.locator('#data-list-row-FR-48');
  await expect(row).toContainText('Lozère');
  // What is drawn at the middle of the row is the row itself, neither hidden by the header nor out of sight.
  await expect.poll(() => row.evaluate(element => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return element.contains(document.elementFromPoint(x + width / 2, y + height / 2));
  })).toBe(true);
});

test('running out of time', async ({ page }) => {
  await page.clock.install();
  await page.goto(DEPARTMENTS);
  await enter(page, 'ain');
  await page.clock.fastForward('10:00');
  await expect(endScreen(page)).toBeHidden();
  await page.clock.fastForward('00:06');

  await expect(endScreen(page)).toContainText('Le temps est écoulé.');
  await expect(endScreen(page)).toContainText('10:06');
});

for (const [language, address, answer] of [
  ['en', 'maps/world-countries-un', 'Name'], ['fr', 'cartes/pays-du-monde-onu', 'Nom'], ['de', 'karten/laender-der-welt-un', 'Name'],
  ['es', 'mapas/paises-del-mundo-onu', 'Nombre'], ['pt', 'mapas/paises-do-mundo-onu', 'Nome']
]) {
  test(`finding a country in ${language}`, async ({ page, request }) => {
    const { territories } = await (await request.get(`/assets/geo-data/${language}/maps/${address.split('/')[1]}.json`)).json();
    const [country] = territories;

    await page.goto(`/${language}/${address}`);
    await page.getByRole('textbox').pressSequentially(country.answers[0]);
    await expect(page.locator('.consultation')).toContainText(answer);
    await expect(page.locator('.consultation')).toContainText(country.name);
  });
}
