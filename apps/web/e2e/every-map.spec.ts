import { expect, test } from '@playwright/test';
import type { ExportedMap, MapSummary } from '@wanderways/geo-data';

const SECTIONS = { en: 'maps', fr: 'cartes', de: 'karten', es: 'mapas', pt: 'mapas' };

// Each listed map can be won by typing the displayed answers, and colours all its territories.
for (const [language, section] of Object.entries(SECTIONS)) {
  test(`every map can be won in ${language}`, async ({ page, request }) => {
    test.slow(); // 8 maps, up to 250 answers each
    const maps: MapSummary[] = await (await request.get(`/assets/geo-data/${language}/maps.json`)).json();
    expect(maps).toHaveLength(8);

    for (const { slug } of maps) {
      const { territories }: ExportedMap = await (await request.get(`/assets/geo-data/${language}/maps/${slug}.json`)).json();
      await page.goto(`/${language}/${section}/${slug}`);
      const field = page.locator('input[type=text]');
      // Filling the field triggers the same check as typing, letter by letter would take minutes.
      for (const { answers } of territories) await field.fill(answers[0]);

      await expect(page.getByRole('dialog'), slug).toContainText(`${territories.length} / ${territories.length}`);
      await expect(page.locator('#map-container .found'), slug).toHaveCount(territories.flatMap(({ areas }) => areas).length);
    }
  });
}
