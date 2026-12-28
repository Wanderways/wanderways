import { expect, test } from '@playwright/test';
import type { ExportedMap } from '@wanderways/geo-data';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DATA = join(__dirname, '../dist/wanderways/assets/geo-data/fr/maps');

test('the page of Europe explains its list, and every country can be selected', async ({ page }) => {
  await page.goto('/fr/cartes');
  await page.getByRole('link', { name: 'Europe' }).click();
  await expect(page).toHaveURL('/fr/cartes/europe');
  await expect(page.getByText('la Russie est en Europe')).toBeVisible();
  await expect(page.getByText("n'expriment aucune opinion de Wanderways")).toBeVisible();

  const { territories }: ExportedMap = JSON.parse(readFileSync(join(DATA, 'pays-d-europe-onu.json'), 'utf8'));
  expect(territories).toHaveLength(44);
  const map = page.locator('#map-container');
  // The map is placed once it is displayed.
  await expect(map.locator('#scaled-map-container')).toHaveAttribute('transform', /./);
  // Looks for a point of the country that nothing covers, as a player would.
  const hidden = await map.evaluate((svg, ids) => {
    svg.scrollIntoView({ block: 'center' });
    return ids.filter(id => {
      const area = svg.querySelector(`#${id}`)!;
      const { left, top, width, height } = area.getBoundingClientRect();
      const steps = Array.from({ length: 40 }, (_, i) => (i + 0.5) / 40);
      return !steps.some(x => steps.some(y => {
        const target = document.elementFromPoint(left + x * width, top + y * height);
        return !!target && area.contains(target);
      }));
    });
  }, territories.map(({ id }) => id));
  expect(hidden).toEqual([]);

  await page.locator('#VA .zone').click();
  await expect(page.locator('app-territory-line')).toContainText('Vatican');
});

test('the neighbours of Europe cannot be selected', async ({ page }) => {
  await page.goto('/fr/cartes/europe');
  await expect(page.locator('#map-container .neighbour')).toHaveCount(19);
  await expect(page.locator('#map-container #TR, #map-container #CY')).toHaveCount(0);
});
