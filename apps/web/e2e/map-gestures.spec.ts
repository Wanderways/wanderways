import { expect, Page, test } from '@playwright/test';

const place = (page: Page) => page.locator('#scaled-map-container');
const transform = (page: Page) => place(page).evaluate(map => map.getAttribute('transform') ?? getComputedStyle(map).transform);
const scroll = (page: Page) => page.evaluate(() => window.scrollY);

/** Puts the map in the middle of the window, ready to be moved. */
async function openMap(page: Page, address: string) {
  await page.goto(address);
  await page.locator('#map-container').scrollIntoViewIfNeeded();
  await page.waitForTimeout(400); // The map is placed 100ms after it loads.
  const { x, y, width, height } = (await page.locator('#map-container').boundingBox())!;
  const bottom = Math.min(y + height, page.viewportSize()!.height);
  return { x: x + width / 2, y: (y + bottom) / 2 };
}

test.describe('with a wheel', () => {
  test('on the page of a place, the wheel scrolls the page, and Ctrl + wheel zooms the map', async ({ page }) => {
    await page.setViewportSize({ width: 1200, height: 700 });
    await page.goto('/fr/cartes/france');
    await page.waitForTimeout(400);
    const { x, y } = (await page.locator('#map-container').boundingBox())!;
    await page.mouse.move(x + 100, Math.min(y + 50, 690));
    const [before, start] = [await transform(page), await scroll(page)];

    await page.mouse.wheel(0, 150);
    await expect.poll(() => scroll(page)).toBeGreaterThan(start);
    await expect(page.getByText('Maintenez Ctrl et utilisez la molette pour zoomer')).toBeVisible();
    await expect(page.locator('.gesture-hint')).toHaveCSS('opacity', '0');
    expect(await transform(page)).toBe(before);

    const scrolled = await scroll(page);
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -150);
    await page.keyboard.up('Control');
    await expect.poll(() => transform(page)).not.toBe(before);
    expect(await scroll(page)).toBe(scrolled);
  });

  test('in a game, the wheel alone still zooms', async ({ page }) => {
    const { x, y } = await openMap(page, '/fr/cartes/departements-francais');
    const before = await transform(page);
    await page.mouse.move(x, y);
    await page.mouse.wheel(0, -150);
    await expect.poll(() => transform(page)).not.toBe(before);
  });

  test('the zoom buttons work with the keyboard', async ({ page }) => {
    await openMap(page, '/fr/cartes/france');
    const before = await transform(page);
    await page.locator('#zoom-in').focus();
    await page.keyboard.press('Enter');
    await expect.poll(() => transform(page)).not.toBe(before);
  });
});

test.describe('with fingers', () => {
  test.use({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });

  /** Slides fingers up by 120px, as a real screen would send it. */
  async function slide(page: Page, fingers: { x: number, y: number }[]) {
    const cdp = await page.context().newCDPSession(page);
    const at = (dy: number) => fingers.map(({ x, y }, id) => ({ x, y: y - dy, id }));
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(0) });
    for (let dy = 10; dy <= 120; dy += 10) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: at(dy) });
      await page.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }

  test('on the page of a place, one finger scrolls the page and two move the map', async ({ page }) => {
    await page.goto('/fr/cartes/france');
    await page.waitForTimeout(400);
    await page.evaluate(() => window.scrollTo(0, 350));
    const finger = { x: 120, y: 500 };
    expect((await page.locator('#map-container').boundingBox())!.y).toBeLessThan(finger.y - 120);
    const [before, start] = [await transform(page), await scroll(page)];

    await slide(page, [finger]);
    await expect(page.locator('.gesture-hint')).toHaveCSS('opacity', '1');
    await expect(page.getByText('Utilisez deux doigts pour déplacer la carte')).toBeVisible();
    await expect.poll(() => scroll(page)).toBeGreaterThan(start);
    expect(await transform(page)).toBe(before);

    await page.waitForTimeout(800); // The page may still be gliding.
    const scrolled = await scroll(page);
    await slide(page, [{ x: 100, y: 450 }, { x: 220, y: 450 }]);
    await expect.poll(() => transform(page)).not.toBe(before);
    expect(await scroll(page)).toBe(scrolled);
  });

  test('in a game, one finger still moves the map', async ({ page }) => {
    const { x, y } = await openMap(page, '/fr/cartes/departements-francais');
    const before = await transform(page);
    await slide(page, [{ x, y }]);
    await expect.poll(() => transform(page)).not.toBe(before);
  });
});
