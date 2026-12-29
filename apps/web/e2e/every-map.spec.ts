import { expect, test } from '@playwright/test';
import type { ExportedMap, MapSummary } from '@wanderways/geo-data';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Every language is played by the tests of geo-data, without a browser: here, each map once, on the built site.
const DATA = join(__dirname, '../dist/wanderways/assets/geo-data/fr');
const read = <T>(path: string): T => JSON.parse(readFileSync(join(DATA, path), 'utf8'));

// Up to 250 copies of the largest maps: these games are about a quarter shorter without them. The screenshots of the trace stay.
test.use({ trace: { mode: 'retain-on-failure', snapshots: false } });

for (const { slug } of read<MapSummary[]>('maps.json')) {
  test(`${slug} can be won`, async ({ page }) => {
    test.slow(); // Up to 250 answers
    const { territories } = read<ExportedMap>(`maps/${slug}.json`);
    await page.goto(`/fr/cartes/${slug}`);
    const field = page.getByRole('textbox', { name: 'Votre réponse' });
    // Filling the field triggers the same check as typing: letter by letter would take minutes.
    for (const { answers } of territories) await field.fill(answers[0]);

    await expect(page.getByRole('dialog')).toContainText(`${territories.length} / ${territories.length}`);
    await expect(page.locator('#map-container .found')).toHaveCount(territories.flatMap(({ areas }) => areas).length);
  });
}
