import { expect, type Page, test } from '@playwright/test';

// ISO-5 (Phase 1 start): the isometric camera on the REAL first Act 1 zone (m01-outskirts, Thornwick
// Outskirts) in a separate page (iso-zone.html). Real Chrome checks: real zone grid from the act1 world
// map (157x142 logical tiles -> 23x21 iso diamonds), real objects mapped to Muse props (275: 2 houses,
// 6 barrels, 267 trees), scale standard, E5 lighting (dark corners, lit centre), real WASD + click
// movement on walkable ground, and 0 console/page errors. The main game page is never touched.
test.use({ viewport: { width: 1280, height: 720 } });

interface IsoZoneState {
  zoneId: string;
  name: string;
  w: number;
  h: number;
  logicalW: number;
  logicalH: number;
  cellTiles: number;
  terrain: {
    grass: number;
    dirt: number;
    water: number;
    rock: number;
    marsh: number;
    isoGrass: number;
    isoDirt: number;
    isoOther: number;
  };
  props: { total: number; visible: number; byKind: Record<string, number> };
  spawn: { gx: number; gy: number };
  spawnWorld: { gx: number; gy: number };
  hero: {
    gx: number;
    gy: number;
    worldGx: number;
    worldGy: number;
    sector: number;
    sectorName: string;
    moving: boolean;
  };
  heroScreen: [number, number];
  lighting: {
    heroLightRadiusH: number;
    heroLightRadiusPx: number;
    lights: number;
    lightsPulse: boolean;
    heroRim: boolean;
    vignette: boolean;
  };
}

const readState = (page: Page) =>
  page.evaluate(() => (window as unknown as { __isoZone: { state: () => IsoZoneState } }).__isoZone.state());

test('ISO-5: isometric camera on the real Act 1 zone (Thornwick Outskirts), real data, E5 lighting, 0 errors', async ({
  page,
}) => {
  test.setTimeout(120_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`PAGEERR ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`CONSOLE ${m.text()}`);
  });

  await page.goto('/thornvael/iso-zone.html');
  await page.waitForFunction(() => Boolean((window as unknown as { __isoZone?: unknown }).__isoZone), null, {
    timeout: 30_000,
  });
  await page.waitForTimeout(800);

  const st0 = await readState(page);
  // Real zone data from act1-world map: m01-outskirts = 157x142 logical tiles -> 23x21 iso diamonds.
  expect(st0.zoneId).toBe('m01-outskirts');
  expect(st0.name).toBe('Thornwick Outskirts');
  expect(st0.logicalW).toBe(157);
  expect(st0.logicalH).toBe(142);
  expect(st0.cellTiles).toBe(7);
  expect(st0.w).toBe(23);
  expect(st0.h).toBe(21);
  expect(st0.terrain.grass).toBe(19466);
  expect(st0.terrain.dirt).toBe(2828);
  expect(st0.terrain.water).toBe(0);
  expect(st0.terrain.isoGrass + st0.terrain.isoDirt + st0.terrain.isoOther).toBe(st0.w * st0.h);
  expect(st0.terrain.isoDirt).toBeGreaterThan(20);
  // Real objects mapped to Muse iso props: 275 (2 houses, 6 barrels, 267 trees); plenty visible on screen.
  expect(st0.props.total).toBe(275);
  expect(st0.props.byKind.house).toBe(2);
  expect(st0.props.byKind.barrels).toBe(6);
  expect(st0.props.visible).toBeGreaterThanOrEqual(8);
  // Hero starts on the real entry point (town door at world 66.5,21.5).
  expect(st0.spawnWorld.gx).toBeGreaterThan(66);
  expect(st0.spawnWorld.gx).toBeLessThan(74);
  expect(st0.spawnWorld.gy).toBeGreaterThan(21);
  expect(st0.spawnWorld.gy).toBeLessThan(30);
  // E5 lighting present: hero light circle 2.5H, warm house window lights, rim, vignette.
  expect(st0.lighting.heroLightRadiusH).toBe(2.5);
  expect(st0.lighting.heroLightRadiusPx).toBeGreaterThan(250);
  expect(st0.lighting.lights).toBeGreaterThanOrEqual(4);
  expect(st0.lighting.lightsPulse).toBe(true);
  expect(st0.lighting.heroRim).toBe(true);
  expect(st0.lighting.vignette).toBe(true);

  // Lighting E5 in the real frame: corners clearly darker than the lit centre around the hero.
  const luma = await page.evaluate(() => {
    const c = document.getElementById('iso-zone-canvas') as HTMLCanvasElement;
    const ctx = c.getContext('2d');
    if (!ctx) return { center: 0, corner: 0 };
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    const avg = (x0: number, y0: number, w: number, h: number) => {
      let s = 0;
      let n = 0;
      for (let y = Math.round(y0 * c.height); y < Math.round((y0 + h) * c.height); y += 4) {
        for (let x = Math.round(x0 * c.width); x < Math.round((x0 + w) * c.width); x += 4) {
          const i = (y * c.width + x) * 4;
          s += 0.2126 * data[i]! + 0.7152 * data[i + 1]! + 0.0722 * data[i + 2]!;
          n++;
        }
      }
      return s / Math.max(1, n);
    };
    const center = avg(0.42, 0.42, 0.16, 0.22);
    const corner = (avg(0, 0.82, 0.14, 0.18) + avg(0.86, 0.82, 0.14, 0.18)) / 2;
    return { center, corner };
  });
  expect(luma.center).toBeGreaterThan(25);
  expect(luma.corner).toBeLessThan(luma.center * 0.8);

  // Real WASD movement (KeyS = screen south = +gx/+gy), state-feedback hold so slow CI never misses it.
  const before = await readState(page);
  await page.keyboard.down('KeyS');
  await page.waitForFunction(
    () => (window as unknown as { __isoZone: { state: () => IsoZoneState } }).__isoZone.state().hero.moving,
    null,
    { timeout: 4000 },
  );
  const moving = await readState(page);
  await page
    .waitForFunction(
      (b: { gx: number; gy: number }) => {
        const h = (window as unknown as { __isoZone: { state: () => IsoZoneState } }).__isoZone.state().hero;
        return h.gx > b.gx + 0.25 && h.gy > b.gy + 0.25;
      },
      { gx: before.hero.gx, gy: before.hero.gy },
      { timeout: 6000 },
    )
    .catch(() => undefined);
  await page.keyboard.up('KeyS');
  await page.waitForTimeout(150);
  expect(moving.hero.moving).toBe(true);
  expect(moving.hero.sectorName).toBe('S');
  const afterS = await readState(page);
  expect(afterS.hero.gx).toBeGreaterThan(before.hero.gx + 0.15);
  expect(afterS.hero.gy).toBeGreaterThan(before.hero.gy + 0.15);

  // Click-to-walk in a screen direction (E): hero turns to the E row and walks that way.
  const cur = await readState(page);
  await page.mouse.click(cur.heroScreen[0] + 90, cur.heroScreen[1]);
  await page.waitForTimeout(120);
  await page
    .waitForFunction(
      () => !(window as unknown as { __isoZone: { state: () => IsoZoneState } }).__isoZone.state().hero.moving,
      null,
      { timeout: 3500 },
    )
    .catch(() => undefined);
  await page.waitForTimeout(120);
  const clicked = await readState(page);
  expect(['E', 'ENE', 'ESE']).toContain(clicked.hero.sectorName);

  // Same zone, village viewpoint (?)at=ix,iy): the real house objects get warm lit windows.
  await page.goto('/thornvael/iso-zone.html?at=8.3,9.3');
  await page.waitForFunction(() => Boolean((window as unknown as { __isoZone?: unknown }).__isoZone), null, {
    timeout: 30_000,
  });
  await page.waitForTimeout(700);
  const village = await readState(page);
  expect(village.hero.gx).toBeGreaterThan(7.8);
  expect(village.hero.gx).toBeLessThan(9.2);
  expect(village.props.visible).toBeGreaterThanOrEqual(10);

  expect(errors).toEqual([]);
});
