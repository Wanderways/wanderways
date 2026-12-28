import { expect, test } from '@playwright/test';

const PAGES = ['/en/', '/fr/', '/fr/cartes', '/fr/cartes/asie', '/fr/cartes/capitales-du-monde-onu', '/de/karten', '/es/mapas', '/pt/mapas'];

for (const [device, viewport] of [
  ['a computer', { width: 1440, height: 900 }],
  ['a phone', { width: 390, height: 844 }]
] as const) {
  for (const address of PAGES) {
    test(`on ${device}, ${address} loads without a jump nor a missing file`, async ({ page }) => {
      await page.setViewportSize(viewport);
      const missing: string[] = [];
      page.on('response', response => { if (response.status() === 404) missing.push(response.url()); });
      await page.addInitScript(() => {
        const shifts: number[] = [];
        Object.assign(window, { shifts });
        new PerformanceObserver(list => shifts.push(...list.getEntries().map(entry => (entry as unknown as { value: number }).value)))
          .observe({ type: 'layout-shift', buffered: true });
      });
      await page.goto(address);
      await page.waitForLoadState('networkidle');
      await page.evaluate(() => document.fonts.ready);
      // Longer than the animation of the menu
      await page.waitForTimeout(500);

      expect(missing).toEqual([]);
      const shifts = await page.evaluate(() => (window as unknown as { shifts: number[] }).shifts);
      // Above 0.1, Google says that a page is not stable: https://web.dev/articles/cls
      expect(shifts.reduce((sum, shift) => sum + shift, 0)).toBeLessThan(0.1);
    });
  }
}

test('on a computer, the menu slides when the player closes it, and stays closed', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/fr/cartes');
  const menu = page.locator('app-sidenav #side-menu-container');
  await expect(menu).toHaveCSS('animation-name', 'none');
  await expect(menu).toBeInViewport();

  await page.getByRole('button', { name: 'Fermer le menu' }).click();
  await expect(menu).not.toHaveCSS('animation-name', 'none');
  await expect(menu).not.toBeInViewport();
});
