import { expect, test } from '@playwright/test';
import type { ExportedMap } from '@wanderways/geo-data';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DATA = join(__dirname, '../dist/wanderways/assets/geo-data/fr/maps');

/** `list`: another list of the continent, to choose on its page. */
const CONTINENTS: {
  name: string; list?: string; path: string; slug: string; count: number; note: string; target: string; selected: string; neighbours: number; absent: string[];
}[] = [
  { name: 'Europe', path: 'europe', slug: 'pays-d-europe-onu', count: 44, note: 'la Russie est en Europe', target: '#VA .zone', selected: 'Vatican', neighbours: 18, absent: ['TR'] },
  { name: 'Europe', list: 'ISO 3166', path: 'europe', slug: 'pays-d-europe-iso-3166', count: 52, note: 'La liste ISO 3166 les compte à part', target: '#XK', selected: 'Kosovo', neighbours: 18, absent: ['TR', 'CY'] },
  { name: 'Afrique', path: 'afrique', slug: 'pays-d-afrique-onu', count: 54, note: "l'Égypte est en Afrique", target: '#SC .zone', selected: 'Seychelles', neighbours: 36, absent: ['EH', 'ES'] },
  { name: 'Afrique', list: 'ISO 3166', path: 'afrique', slug: 'pays-d-afrique-iso-3166', count: 60, note: 'que l\'ONU rattache à Maurice', target: '#EH', selected: 'Sahara occidental', neighbours: 31, absent: ['ES', 'YE'] },
  { name: 'Amérique du Sud', path: 'amerique-du-sud', slug: 'pays-d-amerique-du-sud-onu', count: 12, note: 'Curaçao sont en Amérique du Nord', target: '#map-container #GY', selected: 'Guyana', neighbours: 21, absent: ['GF', 'FK', 'PA'] },
  { name: 'Amérique du Sud', list: 'ISO 3166', path: 'amerique-du-sud', slug: 'pays-d-amerique-du-sud-iso-3166', count: 16, note: 'île Bouvet, inhabitée', target: '#BV .zone', selected: 'Île Bouvet', neighbours: 18, absent: ['PA', 'TT'] },
  { name: 'Asie', path: 'asie', slug: 'pays-d-asie-onu', count: 48, note: 'Taïwan est dessinée avec la Chine', target: '#SG .zone', selected: 'Singapour', neighbours: 37, absent: ['RU', 'EG', 'TW'] },
  { name: 'Asie', list: 'ISO 3166', path: 'asie', slug: 'pays-d-asie-iso-3166', count: 51, note: 'la liste ISO 3166 les compte à part', target: '#MO .zone', selected: 'Macao', neighbours: 37, absent: ['RU', 'EG'] },
  { name: 'Amérique du Nord', path: 'amerique-du-nord', slug: 'pays-d-amerique-du-nord-onu', count: 23, note: "jusqu'au Panama", target: '#LC .zone', selected: 'Sainte-Lucie', neighbours: 33, absent: ['GL', 'PR', 'MQ', 'CO'] },
  { name: 'Amérique du Nord', list: 'ISO 3166', path: 'amerique-du-nord', slug: 'pays-d-amerique-du-nord-iso-3166', count: 41, note: 'La liste ISO 3166 les compte à part', target: '#GL', selected: 'Groenland', neighbours: 11, absent: ['CO', 'IS'] },
  { name: 'Océanie', path: 'oceanie', slug: 'pays-d-oceanie-onu', count: 14, note: "l'Indonésie est en Asie", target: '#NR .zone', selected: 'Nauru', neighbours: 15, absent: ['ID', 'NC', 'GU', 'PF', 'CK'] },
  { name: 'Océanie', list: 'ISO 3166', path: 'oceanie', slug: 'pays-d-oceanie-iso-3166', count: 29, note: 'La liste ISO 3166 les compte tous à part', target: '#PF .zone', selected: 'Polynésie française', neighbours: 11, absent: ['ID', 'PH'] }
];

for (const { name, list, path, slug, count, note, target, selected, neighbours, absent } of CONTINENTS) {
  test(`the page of the continent "${name}" (${slug}) explains its list, and every country can be selected`, async ({ page }) => {
    await page.goto('/fr/cartes');
    await page.getByRole('link', { name, exact: true }).click();
    await expect(page).toHaveURL(`/fr/cartes/${path}`);
    await expect(page.getByText(note)).toBeVisible();
    await expect(page.getByText("n'expriment aucune opinion de Wanderways")).toBeVisible();

    if (list) await page.getByRole('button', { name: list }).click();
    const { territories }: ExportedMap = JSON.parse(readFileSync(join(DATA, `${slug}.json`), 'utf8'));
    expect(territories).toHaveLength(count);
    const map = page.locator('#map-container');
    // The map is placed once it is displayed.
    await expect(map.locator('#scaled-map-container')).toHaveAttribute('transform', /./);
    // Looks for a point of the country that nothing covers, as a player would.
    const hidden = await map.evaluate((svg, ids) => {
      svg.scrollIntoView({ block: 'center' });
      return ids.filter(id => {
        const area = svg.querySelector(`#${id}`)!;
        // A country of an inset is drawn at two places: its zone is in the inset.
        const { left, top, width, height } = (area.querySelector('.zone') ?? area).getBoundingClientRect();
        const steps = Array.from({ length: 40 }, (_, i) => (i + 0.5) / 40);
        return !steps.some(x => steps.some(y => {
          const target = document.elementFromPoint(left + x * width, top + y * height);
          return !!target && area.contains(target);
        }));
      });
    }, territories.map(({ id }) => id));
    expect(hidden).toEqual([]);

    await page.locator(target).click();
    await expect(page.locator('app-territory-line')).toContainText(selected);
  });

  test(`the neighbours of the continent "${name}" (${slug}) cannot be selected`, async ({ page }) => {
    await page.goto(`/fr/cartes/${path}`);
    if (list) await page.getByRole('button', { name: list }).click();
    await expect(page.locator('#map-container .neighbour')).toHaveCount(neighbours);
    await expect(page.locator(absent.map(id => `#map-container #${id}`).join())).toHaveCount(0);
  });
}

const WORLD_MAPS = [['ONU', 'pays-du-monde-onu'], ['ISO 3166', 'pays-du-monde-iso-3166']] as const;

for (const [name, slug] of WORLD_MAPS) {
  test(`every area of the map of the world "${name}" can be clicked and shows its country, or is neutral`, async ({ page }) => {
    test.slow(); // 250 areas
    await page.goto('/fr/cartes/monde');
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('button', { name, exact: true })).toHaveAttribute('aria-pressed', 'true');
    const { territories }: ExportedMap = JSON.parse(readFileSync(join(DATA, `${slug}.json`), 'utf8'));
    const neutral = slug.endsWith('onu') ? 5 : 0;
    // Without the disputed border areas, that belong to no list, nor the ocean and its grid.
    await expect(page.locator('#map-container .neutral:not(.neighbour, .ocean, .grid)')).toHaveCount(neutral);
    await expect(page.locator('#map-container .neighbour')).toHaveCount(7);

    // Enlarges the map on each area in turn, then clicks a point of it that nothing covers.
    const shown = await page.locator('#map-container').evaluate(async svg => {
      svg.scrollIntoView({ block: 'center' });
      const group = svg.querySelector<SVGGElement>('#scaled-map-container')!;
      const frame = svg.getBoundingClientRect();
      const names: Record<string, string> = {};
      for (const area of Array.from(group.querySelectorAll<SVGGraphicsElement>(':scope > [id]:not([id=""])'))) {
        const box = area.getBBox();
        const scale = Math.min(8, 300 / Math.max(box.width, box.height));
        group.setAttribute('transform', `scale(${scale})`);
        const before = area.getBoundingClientRect();
        const ratio = svg.getScreenCTM()!.a;
        const [x, y] = [frame.x + frame.width / 2 - before.x - before.width / 2, frame.y + frame.height / 2 - before.y - before.height / 2];
        group.setAttribute('transform', `translate(${x / ratio} ${y / ratio}) scale(${scale})`);
        const { left, top, width, height } = area.getBoundingClientRect();
        let target: Element | null = null;
        // Stops at the first point found: most areas need only a few.
        for (let i = 0; i < 1600 && !target; i++) {
          const [column, row] = [(i * 17) % 40, Math.floor(i / 40)];
          const element = document.elementFromPoint(left + (column + 0.5) / 40 * width, top + (((row * 17 + 20) % 40) + 0.5) / 40 * height);
          if (element && area.contains(element)) target = element;
        }
        target?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        await new Promise(resolve => setTimeout(resolve));
        names[area.id] = target ? document.querySelector('app-territory-line')?.textContent?.trim() ?? '' : 'covered';
      }
      return names;
    });

    expect(Object.keys(shown)).toHaveLength(250);
    const owners = new Map(territories.flatMap(({ areas, name: owner }) => areas.map(area => [area, owner] as const)));
    const wrong = Object.entries(shown).filter(([area, text]) => owners.has(area) ? !text.includes(owners.get(area)!) : text !== '');
    expect(wrong).toEqual([]);
    expect(Object.keys(shown).filter(area => !owners.has(area))).toHaveLength(neutral);
  });
}

test('the page of the world explains its two lists and takes no position', async ({ page }) => {
  await page.goto('/fr/cartes/monde');
  // The UN list comes first, as on the continents.
  await expect(page.getByRole('button', { name: 'ONU', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Les deux listes diffèrent')).toBeVisible();
  await expect(page.getByText("n'expriment aucune opinion de Wanderways")).toBeVisible();
});

test('the capitals are marked on their maps, from the start of a game, at the same size whatever the zoom', async ({ page }) => {
  await page.goto('/fr/cartes/pays-d-europe-onu');
  await expect(page.locator('#map-container #FR')).toBeVisible();
  await expect(page.locator('#map-container .capital')).toHaveCount(0);

  await page.goto('/fr/cartes/capitales-d-europe-onu');
  // 44 countries, of which 6 are tiny and already have a circle. The Netherlands have two marks.
  const marks = page.locator('#map-container .capital');
  await expect(marks).toHaveCount(39);
  await expect(marks.first()).toHaveCSS('vector-effect', 'non-scaling-stroke');

  // 54 countries, of which 5 are archipelagos with a circle, and 5 have two marks.
  await page.goto('/fr/cartes/capitales-d-afrique-onu');
  await expect(marks).toHaveCount(54);
  // 12 countries, and two marks in Bolivia.
  await page.goto('/fr/cartes/capitales-d-amerique-du-sud-onu');
  await expect(marks).toHaveCount(13);
  // 48 countries, of which 3 have a circle, and 4 have two marks.
  await page.goto('/fr/cartes/capitales-d-asie-onu');
  await expect(marks).toHaveCount(49);
  // 23 countries, of which 8 are in the inset, each with its zone.
  await page.goto('/fr/cartes/capitales-d-amerique-du-nord-onu');
  await expect(marks).toHaveCount(15);
  // 14 countries, of which 11 are archipelagos with their zones.
  await page.goto('/fr/cartes/capitales-d-oceanie-onu');
  await expect(marks).toHaveCount(3);
  await page.goto('/fr/cartes/chefs-lieux-departements-francais');
  await expect(marks).toHaveCount(101);
  await page.goto('/fr/cartes/capitales-prefectures-japon');
  await expect(marks).toHaveCount(47);

  // Drawn with the departments, whose chief towns are not the answers.
  await page.goto('/fr/cartes/capitales-regions-francaises');
  await expect(page.locator('#map-container [id="FR-23"]')).toBeVisible();
  await expect(marks).toHaveCount(0);

  await page.goto('/fr/cartes/europe');
  await expect(page.locator('#map-container #FR')).toBeVisible();
  await expect(marks).toHaveCount(0);
  await page.getByRole('button', { name: 'Capitales' }).click();
  await expect(marks).toHaveCount(39);
});

for (const [list, answer, slug, count, lacks] of [
  ['Union européenne', 'Pays', 'union-europeenne', 27, ['CH', 'NO', 'GB', 'UA', 'VA']],
  ['Union européenne', 'Capitales', 'union-europeenne-capitales', 27, ['CH', 'NO', 'GB', 'UA', 'VA']],
  ['Espace Schengen', 'Pays', 'espace-schengen', 29, ['CY', 'IE', 'GB', 'UA', 'VA']],
  ['Espace Schengen', 'Capitales', 'espace-schengen-capitales', 29, ['CY', 'IE', 'GB', 'UA', 'VA']],
  // Cyprus is in Asia for the UN.
  ['ONU', 'Pays', 'pays-d-europe-onu', 44, ['CY']]
] as const) {
  test(`on the map "${list}, ${answer}", the countries out of its list are grey like the neighbours`, async ({ page }) => {
    const { territories }: ExportedMap = JSON.parse(readFileSync(join(DATA, `${slug}.json`), 'utf8'));
    expect(territories).toHaveLength(count);
    await page.goto('/fr/cartes/europe');
    await page.getByRole('button', { name: list }).click();
    await page.getByRole('button', { name: answer }).click();
    const map = page.locator('#map-container');
    // The 44 countries of Europe and Cyprus. The neighbours have no code.
    await expect(map.locator('[id].neutral:not([id=""])')).toHaveCount(45 - count);

    const style = (area: Element) => {
      const { fill, stroke, cursor } = getComputedStyle(area.querySelector('.land') ?? area);
      return { fill, stroke, cursor };
    };
    const neighbour = await map.locator('.neighbour').first().evaluate(style);
    for (const id of lacks) expect(await map.locator(`#${id}`).evaluate(style), id).toEqual(neighbour);

    const line = page.locator('app-territory-line');
    await map.locator(`#${lacks[0]}`).click();
    await expect(line).toHaveCount(0);
    await map.locator('#DE').click();
    await expect(line).toContainText('Allemagne');
  });
}

test('Cyprus and its capital can be found on the map of the European Union', async ({ page }) => {
  await page.goto('/fr/cartes/europe');
  await page.getByRole('button', { name: 'Union européenne' }).click();
  await page.getByRole('button', { name: 'Capitales' }).click();
  const map = page.locator('#map-container');
  await expect(map.locator('.capital')).toHaveCount(27);
  await map.locator('#CY').click();
  await expect(page.locator('app-territory-line')).toContainText('Nicosie');
});

test('a country too small to be seen is drawn as a dot in its circle', async ({ page }) => {
  await page.goto('/fr/cartes/afrique');
  const width = await page.locator('#SC .land').evaluate((land: SVGGraphicsElement) => land.getBBox().width);
  expect(width).toBeCloseTo(3);
});

test('the capitals of the world are marked on both of its lists', async ({ page }) => {
  const marks = page.locator('#map-container .capital');
  for (const [slug, count] of [['capitales-du-monde-iso-3166', 185], ['capitales-du-monde-onu', 174]] as const) {
    await page.goto(`/fr/cartes/${slug}`);
    await expect(marks).toHaveCount(count);
  }
});

for (const [device, viewport] of [['a computer', { width: 1280, height: 800 }], ['a phone', { width: 390, height: 844 }]] as const) {
  test(`the whole edge of the world is visible on ${device}, and the ocean cannot be clicked`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/fr/cartes/pays-du-monde-onu');
    const edge = page.locator('#map-container .ocean');
    await expect(edge).toBeVisible();
    // The shape itself: Chrome adds room around the line to the box that it gives.
    const inner = await edge.evaluate((path: SVGGraphicsElement) => {
      const [{ x, y, width, height }, { a, d, e, f }] = [path.getBBox(), path.getScreenCTM()!];
      return { x: x * a + e, y: y * d + f, width: width * a, height: height * d };
    });
    const outer = (await page.locator('#map-container').boundingBox())!;
    // Half of the line is outside the shape.
    expect(inner.x - 0.5).toBeGreaterThanOrEqual(outer.x);
    expect(inner.y - 0.5).toBeGreaterThanOrEqual(outer.y);
    expect(inner.x + inner.width + 0.5).toBeLessThanOrEqual(outer.x + outer.width);
    expect(inner.y + inner.height + 0.5).toBeLessThanOrEqual(outer.y + outer.height);
    // In the south of the Indian Ocean
    const under = await page.evaluate(([x, y]) => document.elementFromPoint(x!, y!)?.id,
      [inner.x + inner.width * 0.7, inner.y + inner.height * 0.8]);
    expect(under).toBe('map-container');
  });
}

test('the maps of the continents have no edge', async ({ page }) => {
  await page.goto('/fr/cartes/pays-d-oceanie-onu');
  await expect(page.locator('#map-container .land').first()).toBeVisible();
  await expect(page.locator('#map-container .ocean')).toHaveCount(0);
});

test('the ISO 3166 map of Europe shows every territory, with Svalbard in its box, and the photos of the UN map', async ({ page }) => {
  await page.goto('/fr/cartes/europe');
  await page.getByRole('button', { name: 'ISO 3166' }).click();
  await expect(page.locator('.banner')).toHaveCSS('background-image', /EUROPE_COUNTRIES_UN\//);
  const map = page.locator('#map-container');
  await expect(map.locator('[id].neutral:not([id=""])')).toHaveCount(0);
  const line = page.locator('app-territory-line');
  for (const [target, name] of [['#XK', 'Kosovo'], ['#JE .zone', 'Jersey'], ['#GG .zone', 'Guernesey'], ['#GI .zone', 'Gibraltar'], ['#FO .zone', 'Îles Féroé']]) {
    await map.locator(target).click();
    await expect(line).toContainText(name);
  }
  await page.getByRole('button', { name: 'Capitales' }).click();
  await expect(page.getByRole('link', { name: 'Contre-la-montre' })).toHaveAttribute('href', '/fr/cartes/capitales-d-europe-iso-3166');
  // The mark of Longyearbyen is on Svalbard, in the box.
  const box = (await map.locator('.separator').boundingBox())!;
  const marks = await map.locator('.capital').evaluateAll(all => all.map(mark => {
    const { x, y, width, height } = mark.getBoundingClientRect();
    return [x + width / 2, y + height / 2];
  }));
  expect(marks.filter(([x, y]) => x > box.x && x < box.x + box.width && y > box.y && y < box.y + box.height)).toHaveLength(1);
});
