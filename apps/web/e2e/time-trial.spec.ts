import { expect, Page, test } from '@playwright/test';

const DEPARTMENTS = '/fr/cartes/departements-francais';

const field = (page: Page) => page.getByRole('textbox', { name: 'Votre réponse' });
const endScreen = (page: Page) => page.getByRole('dialog', { name: /Victoire|Pas cette fois/ });

async function enter(page: Page, answer: string) {
  await field(page).fill('');
  await field(page).pressSequentially(answer);
}

test('from the home page to victory', { tag: '@webkit' }, async ({ page, request }) => {
  test.slow(); // 101 answers, typed letter by letter
  const { territories } = await (await request.get('/assets/geo-data/fr/maps/departements-francais.json')).json();

  await page.goto('/fr/');
  await page.getByText('Cartes', { exact: true }).click();
  await page.getByRole('link', { name: 'France' }).click();
  await page.getByRole('link', { name: 'Contre-la-montre' }).click();
  await expect(field(page)).toBeFocused();
  for (const { answers } of territories) await enter(page, answers[0]);

  await expect(endScreen(page)).toContainText('Victoire !');
  await expect(endScreen(page)).toContainText('101 / 101');
  await expect(endScreen(page)).not.toContainText('Manqué');
  await expect(page.locator('#map-container .found')).toHaveCount(territories.length);
});

test('giving up, exploring the map, then playing again', { tag: '@webkit' }, async ({ page }) => {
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

for (const [width, height] of [[360, 640], [390, 844], [844, 390], [700, 760], [700, 810], [1366, 650], [1440, 900]]) {
  test(`the results of a game scroll to the last one, in a single area, at ${width} x ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(DEPARTMENTS);
    await enter(page, 'ain');
    if (width < 1024) await page.getByRole('button', { name: 'Afficher les résultats' }).click();
    await page.locator('#give-up').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Abandonner' }).click();

    const table = endScreen(page).locator('table');
    await expect(table).toBeVisible();
    const scrollingAreas = await table.evaluate(element => {
      let count = 0;
      for (let area: Element | null = element; area; area = area.parentElement) {
        if (/auto|scroll/.test(getComputedStyle(area).overflowY) && area.scrollHeight > area.clientHeight) count++;
      }
      return count;
    });
    expect(scrollingAreas).toBe(1);

    const last = table.locator('tbody tr').last();
    await expect(last).not.toBeInViewport();
    await table.locator('tbody tr').first().hover();
    await page.mouse.wheel(0, 10_000);
    await expect(last).toBeInViewport({ ratio: 1 });
    // The names of the columns are never left between two rows.
    const [header, area] = await Promise.all([table.locator('th').first().boundingBox(), table.locator('xpath=..').boundingBox()]);
    expect(header!.y - area!.y).toBeLessThanOrEqual(1);
  });
}

for (const [device, viewport] of [['computer', { width: 1512, height: 982 }], ['phone', { width: 360, height: 640 }]] as const) {
  test(`a game on a ${device} hides the header and the menu, and is left with the arrow`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const site = page.locator('app-header, app-sidenav');
    const arrow = page.getByRole('button', { name: 'Quitter la partie' });
    await page.goto('/fr/cartes/france');
    await expect(site).toHaveCount(2);
    await page.getByRole('link', { name: 'Contre-la-montre' }).click();
    await expect(field(page)).toBeFocused();
    await expect(site).toHaveCount(0);
    await expect(page.getByText('Départements français', { exact: true })).toBeInViewport();

    // Nothing to lose yet: no question.
    await arrow.click();
    await expect(page).toHaveURL('/fr/cartes/france');
    await expect(site).toHaveCount(2);

    await page.goto(DEPARTMENTS);
    await enter(page, 'ain');
    await arrow.click();
    await page.keyboard.press('Escape');
    await expect(field(page)).toBeFocused();
    await expect(page).toHaveURL(DEPARTMENTS);

    await arrow.click();
    await page.getByRole('dialog').getByRole('button', { name: 'Abandonner' }).click();
    await expect(page).toHaveURL('/fr/cartes/france');
  });
}

for (const [device, viewport] of [['computer', { width: 1366, height: 650 }], ['phone', { width: 360, height: 640 }]] as const) {
  test(`on a ${device}, the list of a large map tells where territories are missing`, async ({ page }) => {
    const openList = async () => {
      if (device === 'phone') await page.getByRole('button', { name: 'Afficher les résultats' }).click();
    };
    const sector = (name: string) => page.getByRole('button', { name });
    await page.setViewportSize(viewport);
    await page.goto('/fr/cartes/pays-du-monde-onu');
    await expect(field(page)).toBeFocused();
    await enter(page, 'zimbabwe');
    await openList();
    await expect(page.locator('app-sector-line')).toHaveText([/Afrique\s*1 \/ 54/, /Amérique du Nord\s*0 \/ 23/, /Amérique du Sud\s*0 \/ 12/, /Asie\s*0 \/ 48/, /Europe\s*0 \/ 44/, /Océanie\s*0 \/ 14/]);
    // The last country of the longest sector, which has just opened.
    await expect(page.locator('#data-list-row-ZW')).toBeInViewport({ ratio: 0.9 });
    // Then from a long sector to one below it.
    if (device === 'phone') await page.getByRole('button', { name: 'Masquer les résultats' }).click();
    await enter(page, 'japon');
    await openList();
    await expect(page.locator('#data-list-row-JP')).toBeInViewport({ ratio: 0.9 });
    await expect(page.locator('#data-list-row-ZW')).toHaveCount(0);
    await sector('Afrique').click();
    await expect(page.locator('.data-row')).toHaveCount(54);
    await sector('Afrique').click();
    await expect(page.locator('.data-row')).toHaveCount(0);
    await sector('Océanie').click();
    await expect(page.locator('.data-row')).toHaveCount(14);
    // A long sector that closes above the one that opens does not push it out of sight.
    await sector('Afrique').click();
    await sector('Europe').click();
    await expect(page.locator('.data-row')).toHaveCount(44);
    await expect(sector('Europe')).toBeInViewport({ ratio: 0.9 });
    // The field is still ready, unless the drawer is over it.
    if (device === 'computer') await expect(field(page)).toBeFocused();

    await page.locator('#give-up').click();
    await page.getByRole('dialog').getByRole('button', { name: 'Abandonner' }).click();
    const lines = endScreen(page).locator('app-sector-line');
    await expect(lines.first()).toHaveText(/Afrique\s*1 \/ 54/);
    await expect(lines.last()).toHaveText(/Amérique du Sud\s*0 \/ 12/);
    await expect(endScreen(page).locator('td.result')).toHaveCount(54);
  });
}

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

for (const [device, viewport] of [['computer', { width: 1512, height: 982 }], ['laptop', { width: 1200, height: 800 }], ['phone', { width: 360, height: 640 }]] as const) {
  test(`the card of a territory on a ${device} hides neither the field nor the buttons, and goes away`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto(DEPARTMENTS);
    const before = await field(page).boundingBox();
    await enter(page, 'lozere');

    const card = page.locator('app-territory-line');
    await expect(card).toContainText('Mende');
    await expect(field(page)).toBeFocused();
    expect(await field(page).boundingBox()).toEqual(before);
    const [cardBox, buttons] = [(await card.boundingBox())!, (await page.locator('#map-control-container').boundingBox())!];
    expect(cardBox.y + cardBox.height).toBeLessThan(before!.y);
    expect(buttons.y + buttons.height <= cardBox.y || buttons.x >= cardBox.x + cardBox.width).toBe(true);

    await page.mouse.move(0, 0);
    await expect(card).toBeHidden({ timeout: 8000 });
  });
}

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

for (const [language, address] of [
  ['en', 'maps/world-countries-un'], ['fr', 'cartes/pays-du-monde-onu'], ['de', 'karten/laender-der-welt-un'],
  ['es', 'mapas/paises-del-mundo-onu'], ['pt', 'mapas/paises-do-mundo-onu']
]) {
  test(`finding a country in ${language}`, async ({ page, request }) => {
    const { territories } = await (await request.get(`/assets/geo-data/${language}/maps/${address.split('/')[1]}.json`)).json();
    const [country] = territories;

    await page.goto(`/${language}/${address}`);
    await page.getByRole('textbox').pressSequentially(country.answers[0]);
    await expect(page.locator('app-territory-line')).toContainText(country.name);
    await expect(page.locator('app-territory-line')).toContainText(country.capital);
  });
}

test('on a phone, a territory already found is told right above the field, not over the score', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto(DEPARTMENTS);
  await enter(page, 'ain');
  await enter(page, 'ain');
  const message = page.getByText("Vous avez déjà trouvé 'Ain'");
  await expect(message).toBeVisible();
  const [box, fieldBox, score] = [(await message.boundingBox())!, (await field(page).boundingBox())!, (await page.locator('.panel').boundingBox())!];
  expect(box.y + box.height).toBeLessThan(fieldBox.y);
  expect(box.y).toBeGreaterThan(score.y + score.height);
  await expect(message).toBeHidden();
});

for (const width of [1023, 1024, 1025]) {
  test(`the panel of the game keeps its order on a window ${width} px wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 768 });
    await page.goto('/fr/cartes/pays-du-monde-onu');
    const small = width < 1024;
    // The list has its place on a computer, and a button on a small screen.
    await expect(page.locator('.panel > .results')).toHaveCount(small ? 0 : 1);
    const boxOf = async (selector: string) => {
      const { y, height } = (await page.locator(selector).boundingBox())!;
      return { selector, top: y, bottom: y + height };
    };
    // From top to bottom: a card above the map, or a column beside it.
    const order = small ? ['.score', '.title-tile p', 'app-progress-bar', '.map'] : ['.title-tile p', '.score', 'app-progress-bar', '.panel > .results'];
    const boxes = await Promise.all(order.map(boxOf));
    const misplaced = boxes.slice(1).filter(({ top }, i) => top < boxes[i]!.bottom - 1).map(({ selector }) => selector);
    expect(misplaced).toEqual([]);
    expect(boxes.at(-1)!.bottom).toBeLessThanOrEqual(768);
    // Above the map on a computer, the arrow is in line with it.
    if (!small) {
      const [arrow, map] = await Promise.all(['app-leave-button', '.map'].map(selector => page.locator(selector).boundingBox()));
      expect(arrow!.x).toBeCloseTo(map!.x, 0);
    }
  });
}
