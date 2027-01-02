import { expect, test, type Page } from '@playwright/test';

/**
 * CAM-1: the isometric camera from the prototype inside the MAIN game, for every Act 1 zone.
 * Checks the visible iso layer (#iso-world), the approved 2:1 diamond projection + scale standard,
 * y-sort/shadows/E5 lighting state, the view math round-trip through the debug tile bridge and a
 * real move order in classic mouse mode - with zero console/page errors on both Act 1 zones.
 */

interface IsoMainState {
  active: boolean;
  mode: string;
  zoneId?: string;
  isoZoom: number;
  projection: { tileW: number; tileH: number; cellTiles: number; ratio: string };
  scale: {
    heroPx: number;
    doorPx: number;
    house2HPx: number;
    tower3HPx: number;
    treeMinPx: number;
    treeMaxPx: number;
    fencePx: number;
    barrelPx: number;
  };
  hero: { tile: [number, number]; screen: [number, number] | null; art: string; cls: number; female: boolean } | null;
  ySort: boolean;
  shadows: boolean;
  softEdges: boolean;
  town: { dressing: number; smoke: number; hubNpcs: number; teachers: number };
  npcDirections: number;
  weather: { active: boolean; drops: number; wind: number; ripples: number };
  water: { cells: number; ripples: number };
  paths: { waypoints: number; signposts: number };
  bubbles: { active: number; shown: number; last: string };
  outskirts: { fields: number };
  mist: boolean;
  ashWind: boolean;
  grass: { tufts: number; bent: number };
  night: { active: boolean; lights: number };
  lighting: { vignette: boolean; heroLightRadiusPx: number; warmLights: number; heroRim: boolean };
  drawn: { tiles: number; props: number; enemies: number; npcs: number };
  art0101: { sprites: number; textures: number; props: number; used: string[] };
}

interface IsoWindow {
  __isoMain?: { state: () => IsoMainState };
  __playtest?: { snapshot: () => { hero?: unknown; scene?: string } };
  __game?: {
    posTiles: (i: number) => [number, number];
    tile: (x: number, y: number) => [number, number];
    setCameraFollow: (on: boolean) => void;
    centerOn: (x: number, y: number) => void;
  };
}

const stateOf = (page: Page): Promise<IsoMainState> =>
  page.evaluate(() => (window as unknown as IsoWindow).__isoMain!.state());

async function bootAct1(page: Page, node: string, tag: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`PAGEERR ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`CONSOLE ${m.text()}`);
  });
  const char = `e2e${tag}${Date.now().toString(36).slice(-4)}`;
  await page.goto(`/thornvael/?mission=act1-world&campaign=${node}&hero=archer%2Cf%2Ceasy&char=${char}&playtest=1`, {
    waitUntil: 'domcontentloaded',
    timeout: 120_000,
  });
  await page.waitForFunction(() => typeof (window as unknown as IsoWindow).__playtest?.snapshot === 'function', null, {
    timeout: 180_000,
  });
  await page.waitForTimeout(1000);
  // dismiss the briefing / field decisions until the real world scene is open
  for (let i = 0; i < 90; i++) {
    const choice = page.locator('button.commander-choice-btn:visible').first();
    const cont = page.locator('button.gothic-continue-btn:visible').first();
    const nxt = page.getByRole('button', { name: /^(next|continue|begin|advance|skip)/i }).first();
    if (await choice.count().catch(() => 0)) {
      await choice.click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(450);
      continue;
    }
    if (await cont.count().catch(() => 0)) {
      await cont.click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(450);
      continue;
    }
    if ((await nxt.count().catch(() => 0)) && (await nxt.isVisible().catch(() => false))) {
      await nxt.click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(450);
      continue;
    }
    const ok = await page
      .evaluate(() => {
        try {
          const w = window as unknown as IsoWindow;
          const s = w.__playtest?.snapshot();
          return Boolean(s?.hero) && s?.scene !== 'dialogue' && Boolean(w.__isoMain?.state?.().active);
        } catch {
          return false;
        }
      })
      .catch(() => false);
    if (ok) break;
    await page.waitForTimeout(500);
  }
  await page.waitForFunction(() => Boolean((window as unknown as IsoWindow).__game?.posTiles), null, {
    timeout: 90_000,
  }).catch(() => {});
  await page.waitForTimeout(1200);
  // A delayed auto-briefing can appear right after the first one closes; clear again so clicks reach the world.
  for (let pass = 0; pass < 3; pass++) {
    let clicked = false;
    for (let i = 0; i < 12; i++) {
      const cont = page.locator('button.gothic-continue-btn:visible').first();
      const choice = page.locator('button.commander-choice-btn:visible').first();
      if (await choice.count().catch(() => 0)) {
        await choice.click({ timeout: 1200 }).catch(() => {});
        clicked = true;
      } else if (await cont.count().catch(() => 0)) {
        await cont.click({ timeout: 1200 }).catch(() => {});
        clicked = true;
      } else break;
      await page.waitForTimeout(450);
    }
    if (!clicked) break;
    await page.waitForTimeout(600);
  }
  await page.waitForTimeout(800);
  return errors;
}

test.describe('CAM-1 main game isometric camera (Act 1)', () => {
  test.setTimeout(240_000);
  test.use({ viewport: { width: 1280, height: 720 } });

  test('Thornwick (town): 2:1 diamonds, scale standard, y-sort, shadows, E5 lighting, view math', async ({ page }) => {
    const errors = await bootAct1(page, 'town-thornwick', 'town');
    const st = await stateOf(page);
    expect(st.active).toBe(true);
    expect(st.mode).toBe('iso-main');
    expect(st.zoneId).toBe('town');
    expect(st.projection).toEqual({ tileW: 640, tileH: 320, cellTiles: 7, ratio: '2:1' });
    // Approved world scale standard (hero 119 px, door 1H, house 2H, tower 3H, tree 3-4H, fence 0.6H, barrel 0.35H)
    expect(st.scale.heroPx).toBeGreaterThan(118);
    expect(st.scale.heroPx).toBeLessThan(120);
    expect(st.scale.doorPx).toBe(st.scale.heroPx);
    expect(st.scale.house2HPx).toBe(238);
    expect(st.scale.tower3HPx).toBe(358);
    expect(st.scale.treeMinPx).toBe(358);
    expect(st.scale.treeMaxPx).toBe(477);
    expect(st.scale.fencePx).toBe(72);
    expect(st.scale.barrelPx).toBe(42);
    expect(st.ySort).toBe(true);
    expect(st.shadows).toBe(true);
    expect(st.softEdges).toBe(true);
    // ZONE-0: full town dressing (well, stalls, notice board, benches, lanterns, crates...) + chimney smoke
    expect(st.town.dressing).toBeGreaterThanOrEqual(18);
    expect(st.town.smoke).toBeGreaterThan(0);
    // TEACHERS: hub NPCs (incl. skill teachers at the sanctum) stand in the iso town
    expect(st.town.hubNpcs).toBeGreaterThanOrEqual(5);
    expect(st.town.teachers).toBeGreaterThanOrEqual(2);
    expect(st.npcDirections).toBeGreaterThanOrEqual(0);
    // TRAIL-1: signposts at every waypoint crossroads of the act world
    expect(st.paths.waypoints).toBeGreaterThanOrEqual(10);
    expect(st.paths.signposts).toBeGreaterThanOrEqual(10);
    expect(typeof st.bubbles.shown).toBe('number');
    expect(st.bubbles.shown).toBeGreaterThanOrEqual(0);
    expect(st.lighting.vignette).toBe(true);
    expect(st.lighting.heroRim).toBe(true);
    expect(st.lighting.heroLightRadiusPx).toBe(298);
    expect(st.lighting.warmLights).toBeGreaterThan(0);
    expect(st.drawn.tiles).toBeGreaterThan(10);
    expect(st.drawn.props).toBeGreaterThan(10);
    expect(st.drawn.npcs).toBeGreaterThan(0);
    // The iso layer is the visible world canvas (pointer-events pass through to the game canvas)
    const cv = page.locator('#iso-world');
    await expect(cv).toBeVisible();
    expect(await cv.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
    // View math round-trip: world tile -> screen -> tile bridge agrees with the hero's iso screen pos
    const round = await page.evaluate(() => {
      const w = window as unknown as IsoWindow;
      const s = w.__isoMain!.state();
      const tile = s.hero!.tile;
      const scr = w.__game!.tile(tile[0], tile[1]);
      return { scr, heroScr: s.hero!.screen };
    });
    expect(round.heroScr).not.toBeNull();
    expect(Math.abs(round.scr[0] - round.heroScr![0])).toBeLessThan(4);
    expect(Math.abs(round.scr[1] - round.heroScr![1])).toBeLessThan(4);
    expect(errors).toEqual([]);
  });

  test('classic mouse mode: a real move order on the isometric floor moves the hero toward the clicked tile', async ({
    page,
  }) => {
    const errors = await bootAct1(page, 'town-thornwick', 'move');
    const mode = (await page.locator('#btn-controls').textContent())?.trim();
    if (mode !== 'Mouse') {
      await page
        .locator('#btn-controls')
        .click({ timeout: 5000 })
        .catch(() => page.evaluate(() => document.getElementById('btn-controls')?.click()));
      await page.waitForTimeout(400);
    }
    expect((await page.locator('#btn-controls').textContent())?.trim()).toBe('Mouse');
    const before = await page.evaluate(() => {
      const w = window as unknown as IsoWindow;
      const s = w.__isoMain!.state();
      return { pos: w.__game!.posTiles(0), scr: s.hero!.screen! };
    });
    // select the hero with a real left click on his isometric screen position first
    await page.mouse.click(before.scr[0], before.scr[1]);
    await page.waitForTimeout(300);
    // Shift+right-click is a plain move order (an RMB spell would otherwise cast); open cobbles below the hero
    await page.keyboard.down('Shift');
    await page.mouse.click(before.scr[0] - 150, before.scr[1] + 90, { button: 'right' });
    await page.keyboard.up('Shift');
    await page.waitForTimeout(2200);
    const after = await page.evaluate(() => (window as unknown as IsoWindow).__game!.posTiles(0));
    const moved = Math.hypot(after[0] - before.pos[0], after[1] - before.pos[1]);
    expect(moved).toBeGreaterThan(0.8);
    expect(errors).toEqual([]);
  });

  test('Thornwick Outskirts (m01-outskirts): iso world with props and enemies, 0 errors', async ({ page }) => {
    const errors = await bootAct1(page, 'm01-blood-at-the-ford', 'out');
    const st = await stateOf(page);
    expect(st.active).toBe(true);
    expect(st.mode).toBe('iso-main');
    expect(st.zoneId).toBe('m01-outskirts');
    expect(st.drawn.tiles).toBeGreaterThan(10);
    expect(st.drawn.props).toBeGreaterThan(10);
    expect(st.drawn.enemies).toBeGreaterThan(0);
    // ZONE-1: farm fields around the two outskirts farmsteads
    expect(st.outskirts.fields).toBeGreaterThanOrEqual(4);
    // POLISH-GRASS: grass tufts drawn around the hero and bending away from the squad
    expect(st.grass.tufts).toBeGreaterThan(5);
    expect(st.grass.bent).toBeGreaterThan(0);
    await expect(page.locator('#iso-world')).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('Muse 01.01 sheets wired in the iso main layer: swamp, burnt, temple, camp and rocky zones', async ({ page }) => {
    const errors = await bootAct1(page, 'town-thornwick', 'sheets');
    const town = await stateOf(page);
    expect(town.art0101.sprites).toBe(42);
    expect(town.art0101.textures).toBe(4);
    // Look at each themed zone through the real iso camera (camera follow off + centerOn debug bridge).
    const checks: Array<{ id: string; x: number; y: number; expect: string[] }> = [
      { id: 'm01-willows', x: 342, y: 134, expect: ['swampWillow', 'swampReeds'] },
      { id: 'm01-granary', x: 721, y: 86, expect: ['burntHouse', 'burntTreeLarge'] },
      { id: 'm04', x: 146, y: 429, expect: ['templeColumn', 'templeArch'] },
      { id: 'm07', x: 155, y: 570, expect: ['campPalisade'] },
      { id: 'm01-bluff', x: 593, y: 466, expect: ['rockyPine', 'rockyPeak'] },
      { id: 'm01-ford', x: 498, y: 193, expect: ['swampDock', 'swampReeds'] },
      { id: 'm03', x: 224, y: 425, expect: ['rockyPine', 'rockyRidge'] },
    ];
    const seen = new Set<string>();
    for (const c of checks) {
      await page.evaluate(([x, y]) => {
        const w = window as unknown as IsoWindow;
        w.__game!.setCameraFollow(false);
        w.__game!.centerOn(x, y);
      }, [c.x, c.y]);
      await page.waitForTimeout(1300);
      const st = await stateOf(page);
      expect(st.art0101.props, `${c.id} uses 01.01 props`).toBeGreaterThan(2);
      for (const name of c.expect) expect(st.art0101.used, `${c.id} should draw ${name}`).toContain(name);
      if (c.id === 'm01-willows' || c.id === 'm01-bluff') expect(st.mist, `${c.id} drift fog`).toBe(true);
      if (c.id === 'm01-granary') expect(st.ashWind, 'Burned Granary ash wind').toBe(true);
      if (c.id === 'm03') {
        expect(st.night.active, 'NIGHT-FIRE active in Ravenwatch').toBe(true);
        expect(st.night.lights, 'warm light pools in the night zone').toBeGreaterThan(0);
      }
      if (c.id === 'm01-willows') expect(st.night.active, 'NIGHT-FIRE off in daytime Willows').toBe(false);
      if (c.id === 'm01-ford') {
        expect(st.weather.active, 'WEATHER active in River Crossing').toBe(true);
        expect(st.weather.drops, 'rain streaks').toBeGreaterThan(0);
        expect(st.weather.wind, 'wind gusts').toBeGreaterThan(0);
        expect(st.weather.ripples, 'rain ripples in puddles/water').toBeGreaterThan(0);
      }
      if (c.id === 'm01-willows') {
        expect(st.weather.active, 'WEATHER off in Willows').toBe(false);
        // WATER LIFE: ambient ripples on visible swamp water cells
        expect(st.water.cells, 'Willows has visible water cells').toBeGreaterThan(0);
        expect(st.water.ripples, 'Willows water ripples').toBeGreaterThan(0);
      }
      if (c.id === 'm04') {
        expect(st.water.cells, 'Sunken Sanctum has visible water cells').toBeGreaterThan(0);
        expect(st.water.ripples, 'Sunken Sanctum water ripples').toBeGreaterThan(0);
      }
      for (const name of st.art0101.used) seen.add(name);
    }
    // across the five themed zones every 01.01 sheet family is represented
    for (const fam of ['swamp', 'burnt', 'temple', 'camp', 'rocky']) {
      expect([...seen].some((n) => n.startsWith(fam)), `${fam} sheet wired`).toBe(true);
    }
    expect(errors).toEqual([]);
  });
});
