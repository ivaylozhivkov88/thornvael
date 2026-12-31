import { expect, type Page, test } from '@playwright/test';

// Phase 0 isometric prototype (iso.html): real browser checks for 2:1 diamonds, ~3-heroes tile scale,
// the hero-height scale standard, 16-direction row mapping under real movement input, y-sort behind
// and in front of the oak, and the top-down comparison toggle. The main game page is never touched.
test.use({ viewport: { width: 1280, height: 720 } });

interface IsoState {
  mode: 'iso' | 'top';
  hero: { gx: number; gy: number; sector: number; sectorName: string; moving: boolean };
  heroScreen: [number, number];
  hounds: { gx: number; gy: number; sector: number }[];
  scale: {
    tileW: number;
    tileH: number;
    edgePx: number;
    heroFigurePx: number;
    edgeInHeroHeights: number;
    treePx: number;
    fencePx: number;
    rockPx: number;
    standard: {
      hero: number;
      house: number;
      tower: number;
      treeMin: number;
      treeMax: number;
      fence: number;
      barrel: number;
      rockMax: number;
    };
  };
  depth: { hero: number; oak: number; fenceSegments: number[] };
  props: number;
  mudSpots: number;
  buildings: {
    house: {
      kind: string;
      gx: number;
      gy: number;
      heightH: number;
      heightPx: number;
      widthPx: number;
      doorH: number;
      windowsLit: number;
    };
    forge: {
      kind: string;
      gx: number;
      gy: number;
      heightH: number;
      heightPx: number;
      widthPx: number;
      hearthLit: boolean;
    };
    depthHouse: number;
    depthForge: number;
    village: {
      inn: { gx: number; gy: number; heightH: number; heightPx: number; depth: number };
      store: { heightH: number; heightPx: number };
      chapel: { heightH: number; heightPx: number };
      stable: { heightH: number; heightPx: number };
      tower: { gx: number; gy: number; heightH: number; heightPx: number; depth: number };
      lanternPosts: number;
      buildings: number;
      warmLights: number;
      ySorted: boolean;
    };
  };
  backdrop: { ridges: number; parallax: number[]; mistBands: number; smoothNoise: boolean };
  water: {
    stream: boolean;
    pond: boolean;
    softShoreBlurPx: number;
    shimmer: boolean;
    flowSpeedPxPerSec: number;
    reeds: number;
    bridge: { gx: number; gy: number };
    layer: boolean;
  };
  path: {
    routes: number;
    points: number;
    widthGrid: number;
    widthPx: number;
    widthH: number;
    layerIso: boolean;
    layerTop: boolean;
    pixelsIso: number;
    pixelsTop: number;
    texture: string;
    forks: number;
    signs: number;
    signPosts: { gx: number; gy: number }[];
    questPoints: { gx: number; gy: number; name: string }[];
    questMarkers: boolean;
  };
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
  page.evaluate(() => (window as unknown as { __iso: { state: () => IsoState } }).__iso.state());

// Real WASD steering with visual feedback: keeps pressing the keys that close the remaining on-screen
// gap until the hero stands at (tx, ty) on the iso floor (tile 640x320 => half tiles 320x160).
const keyWalk = async (page: Page, tx: number, ty: number) => {
  const deadline = Date.now() + 30_000;
  let stuck = 0;
  while (Date.now() < deadline) {
    const s = await readState(page);
    const dx = (tx - ty - (s.hero.gx - s.hero.gy)) * 320;
    const dy = (tx + ty - (s.hero.gx + s.hero.gy)) * 160;
    const dist = Math.hypot(dx, dy);
    if (dist < 18) break;
    const keys: string[] = [];
    if (dy > 8) keys.push('KeyS');
    else if (dy < -8) keys.push('KeyW');
    if (dx > 8) keys.push('KeyD');
    else if (dx < -8) keys.push('KeyA');
    if (stuck >= 2) {
      // Detour along a single screen axis when the direct line is blocked by a prop (e.g. the well / notice board).
      keys.length = 0;
      if (stuck % 2 === 0) keys.push(dy > 0 ? 'KeyS' : 'KeyW');
      else keys.push(dx > 0 ? 'KeyD' : 'KeyA');
      if (stuck >= 8) stuck = 0;
    }
    for (const k of keys) await page.keyboard.down(k);
    // Hold the keys until the game has actually rendered at least one moving frame and the hero has
    // covered some ground (on slow CI each frame can take 250-400 ms, so fixed short presses get lost).
    const holdStart = Date.now();
    let gainedTotal = 0;
    while (Date.now() - holdStart < 2500) {
      await page.waitForTimeout(50);
      const cur = await readState(page);
      const ndx = (tx - ty - (cur.hero.gx - cur.hero.gy)) * 320;
      const ndy = (tx + ty - (cur.hero.gx + cur.hero.gy)) * 160;
      gainedTotal = dist - Math.hypot(ndx, ndy);
      if (gainedTotal > 22 || Math.hypot(ndx, ndy) < 18) break;
    }
    for (const k of keys) await page.keyboard.up(k);
    await page.waitForTimeout(40);
    stuck = gainedTotal > 8 ? 0 : stuck + 1;
  }
  await page.waitForTimeout(250);
};

const boot = async (page: Page) => {
  await page.goto('/thornvael/iso.html');
  await page.waitForFunction(() => Boolean((window as unknown as { __iso?: unknown }).__iso), null, {
    timeout: 30_000,
  });
  await page.waitForTimeout(500);
};

test('isometric Phase 0 prototype: 2:1 tiles, scale standard, 16 dirs, y-sort, top-down toggle, 0 errors', async ({
  page,
}) => {
  test.setTimeout(240_000);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });

  await boot(page);

  const st0 = await readState(page);
  expect(st0.mode).toBe('iso');
  expect(st0.scale.tileW / st0.scale.tileH).toBe(2);
  expect(st0.scale.edgeInHeroHeights).toBeGreaterThan(2.95);
  expect(st0.scale.edgeInHeroHeights).toBeLessThan(3.05);
  // Hero at least 1.5x the old 72 px; world scale standard: tree 3-4x, fence 0.6x, rock <= 0.5x hero.
  expect(st0.scale.heroFigurePx).toBeGreaterThanOrEqual(72 * 1.5);
  expect(st0.scale.treePx).toBeGreaterThanOrEqual(st0.scale.heroFigurePx * 3);
  expect(st0.scale.treePx).toBeLessThanOrEqual(st0.scale.heroFigurePx * 4);
  expect(st0.scale.fencePx).toBeLessThan(st0.scale.heroFigurePx * 0.7);
  expect(st0.scale.fencePx).toBeGreaterThan(st0.scale.heroFigurePx * 0.5);
  expect(st0.scale.rockPx).toBeLessThanOrEqual(st0.scale.heroFigurePx * 0.5 + 1e-6);
  expect(st0.scale.standard.house).toBe(2);
  expect(st0.scale.standard.tower).toBe(3);
  expect(st0.props).toBeGreaterThanOrEqual(25);
  expect(st0.mudSpots).toBeGreaterThanOrEqual(3);

  // ISO-3 path layer: separate pre-rendered gravel/dirt ribbon over the grass (not baked into tiles), 3 routes with a fork.
  expect(st0.path.routes).toBe(5); // ISO-3 main+2 branches, ISO-8 adds 2 quest sub-branches
  expect(st0.path.points).toBeGreaterThanOrEqual(15);
  expect(st0.path.layerIso).toBe(true);
  expect(st0.path.layerTop).toBe(true);
  expect(st0.path.pixelsIso).toBeGreaterThan(500);
  expect(st0.path.pixelsTop).toBeGreaterThan(500);
  expect(st0.path.widthH).toBeGreaterThan(1);
  expect(st0.path.widthH).toBeLessThan(1.6);
  expect(st0.path.forks).toBe(3);
  expect(st0.path.signs).toBe(3);
  expect(st0.path.signPosts).toHaveLength(3);
  expect(st0.path.questPoints).toHaveLength(3);
  expect(st0.path.questMarkers).toBe(true);
  for (const qp of st0.path.questPoints) {
    expect(qp.name.length).toBeGreaterThan(2);
  }
  // ISO-7 distant ridges: 4 parallax layers with mist and smooth-noise skylines (not flat triangles).
  expect(st0.backdrop.ridges).toBe(4);
  expect(st0.backdrop.mistBands).toBe(3);
  expect(st0.backdrop.smoothNoise).toBe(true);
  expect(st0.backdrop.parallax).toHaveLength(4);
  expect(new Set(st0.backdrop.parallax).size).toBe(4);

  // ISO-6 water: stream + pond layer with soft shore, shimmer, footbridge on the eastern path, reeds on the shore.
  expect(st0.water.stream).toBe(true);
  expect(st0.water.pond).toBe(true);
  expect(st0.water.softShoreBlurPx).toBeGreaterThanOrEqual(6);
  expect(st0.water.shimmer).toBe(true);
  expect(st0.water.flowSpeedPxPerSec).toBeGreaterThan(0);
  expect(st0.water.reeds).toBeGreaterThanOrEqual(8);
  expect(st0.water.layer).toBe(true);
  expect(st0.water.bridge.gx).toBeGreaterThan(10.5);
  expect(st0.water.bridge.gx).toBeLessThan(12.5);
  expect(st0.water.bridge.gy).toBeGreaterThan(7);
  expect(st0.water.bridge.gy).toBeLessThan(9);

  // ISO-4 buildings: Muse's cottage (house ~2H, doorway = 1 hero) + forge hall with lit windows/hearth, y-sorted in front.
  expect(st0.buildings.house.kind).toBe('house');
  expect(st0.buildings.house.heightH).toBe(2);
  expect(st0.buildings.house.heightPx).toBeCloseTo(st0.scale.heroFigurePx * 2, 1);
  expect(st0.buildings.house.doorH).toBeCloseTo(st0.scale.heroFigurePx, 3);
  expect(st0.buildings.house.windowsLit).toBe(2);
  expect(st0.buildings.forge.kind).toBe('forgeHall');
  expect(st0.buildings.forge.hearthLit).toBe(true);
  expect(st0.buildings.depthHouse).toBeGreaterThan(st0.depth.oak);
  expect(st0.buildings.depthForge).toBeGreaterThan(st0.depth.oak);
  expect(st0.lighting.lights).toBe(10); // ISO-1/4 base + ISO-9 village lights

  // ISO-9 full village: inn, general store, chapel, stable, guard tower (3H), 3 lantern posts, y-sorted warm lights.
  expect(st0.buildings.village.inn.heightH).toBeCloseTo(2.4, 5);
  expect(st0.buildings.village.store.heightH).toBe(2.0);
  expect(st0.buildings.village.chapel.heightH).toBeCloseTo(2.6, 5);
  expect(st0.buildings.village.stable.heightH).toBeCloseTo(1.8, 5);
  expect(st0.buildings.village.tower.heightH).toBe(3);
  expect(st0.buildings.village.tower.heightPx).toBeCloseTo(st0.scale.heroFigurePx * 3, 1);
  expect(st0.buildings.village.lanternPosts).toBe(3);
  expect(st0.buildings.village.buildings).toBe(7);
  expect(st0.buildings.village.warmLights).toBe(10);
  expect(st0.buildings.village.ySorted).toBe(true);
  expect(st0.buildings.village.tower.depth).toBeCloseTo(10.3, 5); // painted y-sort depth = gx + gy
  expect(st0.buildings.village.inn.depth).toBeCloseTo(12.6, 5);
  expect(st0.hounds.length).toBeGreaterThanOrEqual(1);
  expect(st0.depth.fenceSegments.length).toBeGreaterThanOrEqual(3);

  // The lit area around the hero shows natural ground / village art (not a blank or uniform canvas).
  const groundShare = await page.evaluate(() => {
    const c = document.getElementById('iso-canvas') as HTMLCanvasElement;
    const ctx = c.getContext('2d');
    if (!ctx) return 0;
    const data = ctx.getImageData(0, 0, c.width, c.height).data;
    let total = 0;
    let natural = 0;
    for (let y = Math.round(c.height * 0.3); y < c.height * 0.85; y += 29) {
      for (let x = Math.round(c.width * 0.22); x < c.width * 0.8; x += 31) {
        const i = (y * c.width + x) * 4;
        total++;
        const r = data[i]!;
        const g = data[i + 1]!;
        const bl = data[i + 2]!;
        if ((g > r * 0.85 && g > bl * 1.05 && g > 22) || (r > 32 && r > bl * 1.12)) natural++;
      }
    }
    return natural / Math.max(1, total);
  });
  expect(groundShare).toBeGreaterThan(0.6);

  // Lighting E5: soft hero light circle (2.5 hero heights), dark vignette edges, warm pulsing lights, rim light.
  expect(st0.lighting.heroLightRadiusH).toBe(2.5);
  expect(st0.lighting.heroLightRadiusPx).toBeGreaterThan(250);
  expect(st0.lighting.lights).toBeGreaterThanOrEqual(1);
  expect(st0.lighting.lightsPulse).toBe(true);
  expect(st0.lighting.heroRim).toBe(true);
  expect(st0.lighting.vignette).toBe(true);
  const luma = await page.evaluate(() => {
    const c = document.getElementById('iso-canvas') as HTMLCanvasElement;
    const ctx = c.getContext('2d');
    if (!ctx) return { center: 0, corner: 1 };
    const lum = (x: number, y: number) => {
      const d = ctx.getImageData(Math.round(x * (c.width / 1280)), Math.round(y * (c.height / 720)), 1, 1).data;
      return 0.2126 * d[0]! + 0.7152 * d[1]! + 0.0722 * d[2]!;
    };
    const center = (lum(430, 420) + lum(840, 420) + lum(500, 500) + lum(780, 500)) / 4;
    // E5 vignette corners: bottom corners + dark side edges (the ISO-7 far-ridge band brightens only the top strip).
    const corner = (lum(24, 700) + lum(1256, 700) + lum(24, 560) + lum(1256, 560)) / 4;
    return { center, corner };
  });
  // Dark edges + soft bright circle around the hero: the corners are clearly darker than the lit area.
  expect(luma.center).toBeGreaterThan(25);
  expect(luma.corner).toBeLessThan(luma.center * 0.75);

  // Real WASD movement along the iso axis: KeyS = screen south, sprite row 0 (S).
  const before = await readState(page);
  await page.keyboard.down('KeyS');
  await page.waitForFunction(
    () => (window as unknown as { __iso: { state: () => IsoState } }).__iso.state().hero.moving,
    null,
    { timeout: 4000 },
  );
  const moving = await readState(page);
  await page
    .waitForFunction(
      (b: { gx: number; gy: number }) => {
        const h = (window as unknown as { __iso: { state: () => IsoState } }).__iso.state().hero;
        return h.gx > b.gx + 0.35 && h.gy > b.gy + 0.35;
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

  // Walk (real keys) to an open spot south of the village green, then click 16 screen directions and read the 16 rows.
  await keyWalk(page, 7.7, 8.3);
  await keyWalk(page, 7.55, 9.45);
  const open = await readState(page);
  expect(open.hero.gx).toBeGreaterThan(7.1);
  expect(open.hero.gx).toBeLessThan(8.05);
  expect(open.hero.gy).toBeGreaterThan(9.0);
  expect(open.hero.gy).toBeLessThan(9.9);
  const expected = ['S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW', 'N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE'];
  const seen: string[] = [];
  for (let k = 0; k < 16; k++) {
    const angle = Math.PI / 2 + (k * Math.PI) / 8;
    let got = '';
    for (let attempt = 0; attempt < 4 && got !== expected[k]; attempt++) {
      // Step back to the open spot if a previous direction drifted the hero against a prop.
      if (attempt > 0) await keyWalk(page, 7.55, 9.45);
      // Aim from the hero's actual on-screen position (camera may trail slightly while moving).
      const cur = await readState(page);
      const sx = cur.heroScreen[0] + Math.cos(angle) * 85;
      const sy = cur.heroScreen[1] + Math.sin(angle) * 85;
      await page.mouse.click(sx, sy);
      await page.waitForTimeout(60);
      await page
        .waitForFunction(
          (prev: string) => {
            const h = (window as unknown as { __iso: { state: () => IsoState } }).__iso.state().hero;
            return h.moving || h.sectorName !== prev;
          },
          got,
          { timeout: 2500 },
        )
        .catch(() => undefined);
      await page
        .waitForFunction(
          () => !(window as unknown as { __iso: { state: () => IsoState } }).__iso.state().hero.moving,
          null,
          { timeout: 3500 },
        )
        .catch(() => undefined);
      await page.waitForTimeout(140);
      got = (await readState(page)).hero.sectorName;
    }
    seen.push(got);
  }
  expect(seen, `seen sectors: ${seen.join(',')}`).toHaveLength(16);
  expect(new Set(seen).size, `seen sectors: ${seen.join(',')}`).toBe(16);
  expect(seen).toEqual([
    'S',
    'SSW',
    'SW',
    'WSW',
    'W',
    'WNW',
    'NW',
    'NNW',
    'N',
    'NNE',
    'NE',
    'ENE',
    'E',
    'ESE',
    'SE',
    'SSE',
  ]);
  const afterClicks = await readState(page);
  expect(Math.hypot(afterClicks.hero.gx - open.hero.gx, afterClicks.hero.gy - open.hero.gy)).toBeLessThan(1.5);

  // Y-sort with the big oak at (7.12, 7.94): reload, walk behind the tree, then in front.
  await boot(page);
  await keyWalk(page, 6.21, 7.39);
  const behind = await readState(page);
  expect(behind.hero.gx).toBeGreaterThan(5.8);
  expect(behind.hero.gx).toBeLessThan(6.65);
  expect(behind.hero.gy).toBeGreaterThan(7.0);
  expect(behind.hero.gy).toBeLessThan(7.8);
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
  await page.keyboard.down('KeyA');
  await page
    .waitForFunction(
      (gx0: number) => (window as unknown as { __iso: { state: () => IsoState } }).__iso.state().hero.gx < gx0 - 0.1,
      top.hero.gx,
      { timeout: 5000 },
    )
    .catch(() => undefined);
  await page.keyboard.up('KeyA');
  await page.waitForTimeout(150);
  const topMoved = await readState(page);
  expect(topMoved.hero.gx).toBeLessThan(top.hero.gx - 0.1);
  // Toggle back with the button.
  await page.locator('#iso-toggle').click();
  await page.waitForTimeout(250);
  expect((await readState(page)).mode).toBe('iso');

  // Walk around the oak into the foreground: waypoint north-east of the trunk, then directly in front.
  await boot(page);
  await keyWalk(page, 7.72, 8.2);
  await keyWalk(page, 7.65, 8.85);
  const front = await readState(page);
  expect(front.depth.hero).toBeGreaterThan(front.depth.oak); // drawn after the oak -> in front
  expect(front.hero.gx).toBeGreaterThan(7.3);
  expect(front.hero.gx).toBeLessThan(8.0);
  expect(front.hero.gy).toBeGreaterThan(8.4);
  expect(front.hero.gy).toBeLessThan(9.25);

  expect(errors).toEqual([]);
});
