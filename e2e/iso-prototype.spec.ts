import { expect, test, type Page } from '@playwright/test';

// Phase 0 isometric prototype (iso.html): real browser checks for 2:1 diamonds, ~3-heroes tile scale,
// 16-direction row mapping under real movement input, y-sort behind/in front of the oak, and the
// top-down comparison toggle. The main game page is never touched by this scene.
test.use({ viewport: { width: 1280, height: 720 } });

interface IsoState {
  mode: 'iso' | 'top';
  hero: { gx: number; gy: number; sector: number; sectorName: string; moving: boolean };
  hounds: { gx: number; gy: number; sector: number }[];
  scale: { tileW: number; tileH: number; edgePx: number; heroFigurePx: number; edgeInHeroHeights: number };
  depth: { hero: number; oak: number; fenceSegments: number[] };
  props: number;
  mudSpots: number;
}

const readState = (page: Page) =>
  page.evaluate(() => (window as unknown as { __iso: { state: () => IsoState } }).__iso.state());

const holdKey = async (page: Page, key: string, ms: number) => {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
  await page.waitForTimeout(120);
};

test('isometric Phase 0 prototype: 2:1 tiles, 16 dirs, y-sort, top-down toggle, 0 errors', async ({ page }) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });

  await page.goto('/thornvael/iso.html');
  await page.waitForFunction(() => Boolean((window as unknown as { __iso?: unknown }).__iso), null, { timeout: 30_000 });
  await page.waitForTimeout(500);

  const st0 = await readState(page);
  expect(st0.mode).toBe('iso');
  expect(st0.scale.tileW / st0.scale.tileH).toBe(2);
  expect(st0.scale.edgeInHeroHeights).toBeGreaterThan(2.9);
  expect(st0.scale.edgeInHeroHeights).toBeLessThan(3.1);
  expect(st0.props).toBeGreaterThanOrEqual(10);
  expect(st0.mudSpots).toBeGreaterThanOrEqual(3);
  expect(st0.hounds.length).toBeGreaterThanOrEqual(1);
  expect(st0.depth.fenceSegments.length).toBeGreaterThanOrEqual(3);

  // The canvas shows grass/mud ground (majority of sampled pixels are greenish, not blank/dark).
  const greenShare = await page.evaluate(() => {
    const c = document.getElementById('iso-canvas') as HTMLCanvasElement;
    const ctx = c.getContext('2d');
    if (!ctx) return 0;
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let total = 0;
    let green = 0;
    for (let y = 40; y < c.height - 40; y += 37) {
      for (let x = 40; x < c.width - 40; x += 41) {
        const i = (y * c.width + x) * 4;
        total++;
        if (data[i + 1]! > data[i]! * 0.92 && data[i + 1]! > data[i + 2]! * 1.1 && data[i + 1]! > 25) green++;
      }
    }
    return green / Math.max(1, total);
  });
  expect(greenShare).toBeGreaterThan(0.5);

  // Real WASD movement along the iso axis: KeyS = screen south, sprite row 0 (S).
  const before = await readState(page);
  await page.keyboard.down('KeyS');
  await page.waitForTimeout(280);
  const moving = await readState(page);
  await page.waitForTimeout(250);
  await page.keyboard.up('KeyS');
  await page.waitForTimeout(150);
  expect(moving.hero.moving).toBe(true);
  expect(moving.hero.sectorName).toBe('S');
  const afterS = await readState(page);
  expect(afterS.hero.gx).toBeGreaterThan(before.hero.gx + 0.2);
  expect(afterS.hero.gy).toBeGreaterThan(before.hero.gy + 0.2);

  // Walk (real keys) to an open spot right of the fence/pine, then click 16 screen directions and read the 16 sprite rows.
  await holdKey(page, 'KeyD', 4000);
  await holdKey(page, 'KeyS', 1570);
  const open = await readState(page);
  expect(open.hero.gx).toBeGreaterThan(11.0);
  expect(open.hero.gy).toBeGreaterThan(6.7);
  const heroX = 640;
  const heroY = 360 + 18; // camera focus is 18 px above the hero's feet on the iso floor
  const seen: string[] = [];
  for (let k = 0; k < 16; k++) {
    const angle = Math.PI / 2 + (k * Math.PI) / 8;
    await page.mouse.click(heroX + Math.cos(angle) * 90, heroY + Math.sin(angle) * 90);
    await page.waitForTimeout(80);
    await page
      .waitForFunction(() => !(window as unknown as { __iso: { state: () => IsoState } }).__iso.state().hero.moving, null, { timeout: 1500 })
      .catch(() => undefined);
    await page.waitForTimeout(180);
    const s = await readState(page);
    seen.push(s.hero.sectorName);
  }
  expect(seen, `seen sectors: ${seen.join(',')}`).toHaveLength(16);
  expect(new Set(seen).size, `seen sectors: ${seen.join(',')}`).toBe(16);
  expect(seen).toEqual(['S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE']);
  // The hero stayed in the open area (no teleport; no obstacle skip).
  const afterClicks = await readState(page);
  expect(Math.hypot(afterClicks.hero.gx - open.hero.gx, afterClicks.hero.gy - open.hero.gy)).toBeLessThan(1.2);

  // Y-sort with the big oak at (8.1, 9.3): reload, real keys behind the tree, then in front.
  await page.reload();
  await page.waitForFunction(() => Boolean((window as unknown as { __iso?: unknown }).__iso), null, { timeout: 30_000 });
  await page.waitForTimeout(400);
  await holdKey(page, 'KeyA', 900);
  await holdKey(page, 'KeyS', 630);
  const behind = await readState(page);
  expect(behind.hero.gx).toBeGreaterThan(7.3);
  expect(behind.hero.gx).toBeLessThan(7.9);
  expect(behind.hero.gy).toBeGreaterThan(8.5);
  expect(behind.hero.gy).toBeLessThan(9.1);
  expect(behind.depth.hero).toBeLessThan(behind.depth.oak); // drawn before the oak -> hidden behind it

  // Top-down comparison view of the same zone/state (toggled while standing in the open behind the oak).
  await page.locator('#iso-toggle').click();
  await page.waitForTimeout(350);
  const top = await readState(page);
  expect(top.mode).toBe('top');
  expect(top.hero.gx).toBeCloseTo(behind.hero.gx, 3);
  expect(top.hero.gy).toBeCloseTo(behind.hero.gy, 3);
  expect(top.hounds).toHaveLength(2);
  // Moving in top-down still works with the same real keys (KeyA = screen left = -gx).
  await holdKey(page, 'KeyA', 350);
  const topMoved = await readState(page);
  expect(topMoved.hero.gx).toBeLessThan(top.hero.gx - 0.1);
  // Toggle back with the button.
  await page.locator('#iso-toggle').click();
  await page.waitForTimeout(250);
  expect((await readState(page)).mode).toBe('iso');

  // Walk in front of the oak: KeyD (right), then KeyS (down) into the foreground.
  await holdKey(page, 'KeyD', 900);
  await holdKey(page, 'KeyS', 900);
  const front = await readState(page);
  expect(front.depth.hero).toBeGreaterThan(front.depth.oak); // drawn after the oak -> in front
  expect(front.hero.gx).toBeGreaterThan(8.6);
  expect(front.hero.gy).toBeGreaterThan(8.9);

  expect(errors).toEqual([]);
});
