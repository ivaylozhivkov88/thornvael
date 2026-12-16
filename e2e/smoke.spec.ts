import { expect, test } from '@playwright/test';

declare global {
  interface Window {
    __game?: {
      sim: { tick: number };
      selected(): number[];
      unitScreen(i: number): [number, number] | null;
      posTiles(i: number): [number, number];
    };
  }
}

for (const name of ['ford', 'market', 'fen', 'ravenwatch', 'sanctum']) {
  test(`mission ${name} opens and ticks`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.stack ?? e.message));
    await page.goto(`/thornvael/?mission=${name}&hero=warrior,m,medium`);
    await page.waitForFunction(() => window.__game);
    const dialogue = page.locator('#gothic-dialogue');
    const contBtn = dialogue.locator('.gothic-continue-btn, .optional-choice-btn').first();
    // The briefing pages ahead of the first tick are authored content and grow
    // with every scene pack, so bound this by time instead of a fixed click count.
    const deadline = Date.now() + 30_000;
    while (Date.now() < deadline) {
      const ticked = await page.evaluate(() => (window.__game?.sim.tick ?? 0) >= 1);
      const open = await dialogue.isVisible().catch(() => false);
      if (ticked && !open) break;
      if (await contBtn.isVisible().catch(() => false)) {
        await contBtn.click();
        await page.waitForTimeout(40);
      } else {
        await page.waitForTimeout(80);
      }
    }
    // The opening script message pauses the clock within a few ticks, so ticking at all proves the mission runs.
    await page.waitForFunction(() => window.__game!.sim.tick >= 1);
    expect(errors).toEqual([]);
  });
}

test('touch: hold on open ground opens the radial menu with 44 px buttons; portraits are listed', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/thornvael/?hero=warrior,m,medium');
  await page.waitForFunction(() => window.__game);
  const [sx, sy] = (await page.evaluate(() => window.__game!.unitScreen(0)))!;
  await page.mouse.click(sx, sy); // select the hero
  const x = sx + 160;
  const y = sy + 20;
  await page.evaluate(([px, py]) => {
    const c = document.getElementById('game')!;
    c.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 7, pointerType: 'touch', isPrimary: true, clientX: px, clientY: py, bubbles: true }));
  }, [x, y]);
  await page.waitForTimeout(700);
  const boxes = await page.locator('.radial > button').evaluateAll((els) => els.map((e) => [e.getBoundingClientRect().width, e.getBoundingClientRect().height]));
  expect(boxes.length).toBe(4);
  for (const [w, h] of boxes) expect(Math.min(w, h)).toBeGreaterThanOrEqual(44);
  const chips = await page.locator('.squad-bar .squad-member').evaluateAll((els) => els.map((e) => e.getBoundingClientRect().width));
  expect(chips.length).toBeGreaterThan(0);
  for (const w of chips) expect(w).toBeGreaterThanOrEqual(44);
  expect(errors).toEqual([]);
});

test('the menu shell opens on a bare address with single player reachable', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('/thornvael/');
  await expect(page.getByRole('button', { name: 'Single Player', exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test('load, select, move, offline reload', async ({ page, context }) => {
  await page.goto('/thornvael/?hero=warrior,m,medium');
  await page.waitForFunction(() => window.__game);
  await page.locator('#btn-controls').click();

  // select the hero by clicking it
  const [sx, sy] = (await page.evaluate(() => window.__game!.unitScreen(0)))!;
  await page.mouse.click(sx, sy);
  expect(await page.evaluate(() => window.__game!.selected())).toEqual([0]);

  // order a move with the right mouse button and wait for the sim to carry it out
  const before = await page.evaluate(() => window.__game!.posTiles(0));
  await page.mouse.click(sx + 90, sy + 20, { button: 'right' });
  await page.waitForFunction((x) => window.__game!.posTiles(0)[0] > x + 1, before[0]);

  // service worker takes control and runtime-caches the scene's sprites, then reload without a network
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await page.waitForFunction(
    () =>
      navigator.serviceWorker.controller !== null &&
      Boolean(window.__game) &&
      Array.from(document.images).every((img) => img.complete),
  );
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.__game);
  expect(await page.evaluate(() => window.__game!.sim.tick)).toBeGreaterThanOrEqual(0);
});

test.describe('desktop mouse controls', () => {
  test.use({ viewport: { width: 1366, height: 768 } });

  test('no virtual stick on desktop; movement is click-only', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/thornvael/?hero=warrior,m,medium');
    await page.waitForFunction(() => window.__game);
    // Headless Chromium reports (pointer: coarse) with zero touch points —
    // the stick is touch-only, so it must still stay hidden here.
    await expect(page.locator('#virtual-stick-container')).toBeHidden();
    // The game boots in WASD mode; switch to Mouse mode like the other
    // click-to-move tests do.
    await page.locator('#btn-controls').click();
    // Mouse clicks reach the map: clicking the hero selects it, and a right
    // click orders a real move (nothing swallows mouse input).
    const [sx, sy] = (await page.evaluate(() => window.__game!.unitScreen(0)))!;
    await page.mouse.click(sx, sy);
    expect(await page.evaluate(() => window.__game!.selected())).toEqual([0]);
    const before = await page.evaluate(() => window.__game!.posTiles(0));
    await page.mouse.click(sx + 90, sy + 20, { button: 'right' });
    await page.waitForFunction((x) => window.__game!.posTiles(0)[0] !== x[0] || window.__game!.posTiles(0)[1] !== x[1], before);
    await expect(page.locator('#virtual-stick-container')).toBeHidden();
    await page.screenshot({ path: 'test-results/stick-desktop-hidden.png' });
    expect(errors).toEqual([]);
  });
});
