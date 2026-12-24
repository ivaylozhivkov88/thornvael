/**
 * Live verification for Highcrest (Act 4) NPC spawn — 24.12.2026.
 * Captures all 13 spawned NPCs (3 town + 10 field) live in act4-world with their map record,
 * routine position/phase/activity, name label and (where the phase has a talk) a speech bubble.
 *
 * Sister Vesper is captured mid-walk at the 18:00 phase change so her name label sits on open
 * street instead of under the cobblestone overlay at ash-shrine / mess-hall (pre-existing z-order
 * in src/render.ts, out of scope). Cinder-Tongue and Elias are captured with an active talk bubble
 * at mess-hall / ash-shrine; their name labels are hidden there by the same overlay (documented
 * in docs/NPC-SPAWN-HIGHCREST.md).
 *
 * Run: node tools/npc-spawn-highcrest-live.mjs --url=http://localhost:5311/thornvael/ --shots=docs/screenshots
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = arg('url', 'http://localhost:5311/thornvael/');
const shotsDir = arg('shots', 'docs/screenshots');
const reportFile = arg('report', '.planning/npc-spawn-highcrest-live.json');
mkdirSync(shotsDir, { recursive: true });
mkdirSync('.planning', { recursive: true });

// hero placement candidates far from the framed NPC (known walkable POI tiles)
const HERO_TILES = [
  [25, 22],
  [10, 30],
  [17, 15],
  [26, 34],
  [24, 17],
  [31, 31],
  [38, 15],
  [20, 29],
  [23, 16],
  [25, 21],
  [17, 16],
];
const pickHero = (cx, cy) => HERO_TILES.find(([x, y]) => Math.max(Math.abs(x - cx), Math.abs(y - cy)) >= 3) ?? [25, 22];

// One static scene per spawned NPC: hour, camera centre (tile coords), record tile, hero tile.
const SCENES = [
  // 09:00 morning
  { id: 'field-ash-scout', short: 'ash-scout', hour: 9, cam: [10.5, 27], record: [26, 5], hero: [10, 30] },
  { id: 'field-siege-sapper', short: 'siege-sapper', hour: 9, cam: [10.5, 27], record: [10, 27], hero: [10, 30] },
  // 12:00 midday
  { id: 'npc-vok-forgemaster', short: 'vok-forgemaster', hour: 12, cam: [16.5, 12], record: [16, 13], hero: [17, 15] },
  { id: 'field-foundry-stoker', short: 'foundry-stoker', hour: 12, cam: [16.5, 12], record: [17, 13], hero: [17, 15] },
  { id: 'field-mad-prophet', short: 'mad-prophet', hour: 12, cam: [10.5, 11], record: [24, 19], hero: [11, 15], waitBubble: true },
  // 15:00 afternoon
  { id: 'npc-rowan-commander', short: 'rowan-commander', hour: 15, cam: [26.5, 31], record: [32, 11], hero: [26, 34] },
  { id: 'field-greystone-sentry', short: 'greystone-sentry', hour: 15, cam: [26.5, 31], record: [26, 31], hero: [26, 34] },
  { id: 'npc-elias-penitent', short: 'elias-penitent', hour: 15, cam: [24.5, 14], record: [24, 15], hero: [24, 17], waitBubble: true },
  { id: 'field-ash-collector', short: 'ash-collector', hour: 15, cam: [30.5, 29], record: [30, 30], hero: [31, 31] },
  { id: 'field-disgraced-scribe', short: 'disgraced-scribe', hour: 15, cam: [38.5, 12], record: [22, 11], hero: [38, 15] },
  { id: 'field-siege-deserter', short: 'siege-deserter', hour: 15, cam: [18.5, 27], record: [18, 27], hero: [20, 29] },
  // 19:00 evening
  { id: 'field-threshold-penitent', short: 'threshold-penitent', hour: 19, cam: [16.5, 12], record: [24, 20], hero: [17, 15] },
];

// Walk-transition captures: open at openHour, step to targetTick (absolute clock = sim.dayOffset + sim.tick).
const WALK_SCENES = [
  // 18:00 evening: Sister Vesper walks from ash-shrine to mess-hall across the open street.
  { id: 'field-cinder-apothecary', short: 'cinder-apothecary', openHour: 17, targetTick: 15032, record: [24, 14], hero: [17, 16], phaseLabel: 'evening' },
];

const onlyArg = arg('only', '').split(',').filter(Boolean);
const ACTIVE = onlyArg.length
  ? SCENES.filter((s) => onlyArg.includes(s.short)).concat(WALK_SCENES.filter((s) => onlyArg.includes(s.short)))
  : [...SCENES, ...WALK_SCENES];

const report = { startedAt: new Date().toISOString(), scenes: {}, errors: { page: [], console: [] }, shots: [] };
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
const page = await ctx.newPage();
page.on('pageerror', (e) => report.errors.page.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') report.errors.console.push(m.text());
});

const dismissDialogue = async () => {
  for (let round = 0; round < 8; round++) {
    for (let i = 0; i < 24; i++) {
      const acted = await page.evaluate(() => {
        const d = document.querySelector('#gothic-dialogue');
        if (d && !d.hidden) {
          const c = d.querySelector('.optional-choice-btn, .commander-choice-btn');
          if (c) {
            c.click();
            return 'choice';
          }
          const b = d.querySelector('.gothic-continue-btn');
          if (b) {
            b.click();
            return 'continue';
          }
          return 'dialogue';
        }
        const p = document.querySelector('#panel');
        if (p && !p.hidden) {
          const b = p.querySelector('button:not([disabled])');
          if (b) {
            b.click();
            return 'panel';
          }
        }
        return '';
      });
      if (!acted) break;
      await page.waitForTimeout(140);
    }
    await page.waitForTimeout(300);
    const still = await page.evaluate(() => Boolean(document.querySelector('#gothic-dialogue:not([hidden])')));
    if (!still) return;
  }
};

const setPaused = async (want) => {
  const cur = () => page.evaluate(() => Boolean(window.__game.paused?.()));
  for (let i = 0; i < 4; i++) {
    if ((await cur()) === want) return true;
    await page.keyboard.press('Pause');
    await page.waitForTimeout(220);
  }
  return (await cur()) === want;
};

const shot = async (name) => {
  await dismissDialogue();
  await page.evaluate(() => {
    try {
      window.__game.step(1);
    } catch {}
  });
  await page.waitForTimeout(170);
  await page.screenshot({ path: join(shotsDir, name) });
  if (!report.shots.includes(name)) report.shots.push(name);
};

async function openMission(mission, time) {
  const url = `${base}?mission=${mission}&hero=warrior,m,medium&playtest=1&time=${time}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 180000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 180000 }).catch(() => {});
  for (let i = 0; i < 80; i++) {
    await dismissDialogue();
    if (await page.evaluate(() => Boolean(window.__game?.sim?.hero)).catch(() => false)) break;
    await page.waitForTimeout(200);
  }
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  for (let i = 0; i < 14; i++) {
    await dismissDialogue();
    await page.waitForTimeout(300);
  }
  await dismissDialogue();
  await setPaused(true);
  await page.waitForTimeout(450);
  await dismissDialogue();
  await page.evaluate(() => {
    const sim = window.__game.sim;
    try {
      sim.explored?.fill(1);
      sim.visible?.fill(1);
    } catch {}
  });
}

const frameOn = async (cx, cy) => {
  await page.evaluate(
    ([x, y]) => {
      const g = window.__game;
      try {
        g.setCameraFollow?.(false);
      } catch {}
      try {
        g.sim.explored?.fill(1);
        g.sim.visible?.fill(1);
      } catch {}
      g.centerOn(x, y);
      if (g.paused?.()) {
        try {
          g.step(1);
        } catch {}
        g.centerOn(x, y);
      }
    },
    [cx, cy],
  );
  await page.waitForTimeout(200);
};

const placeHero = async (hx, hy, cx, cy) => {
  await page.evaluate(
    ([px, py, tx, ty]) => {
      const g = window.__game;
      const sim = g.sim;
      try {
        sim.explored?.fill(1);
        sim.visible?.fill(1);
      } catch {}
      sim.place(0, px, py);
      sim.cb.hpMax[0] = Math.max(sim.cb.hpMax[0], 90000);
      sim.cb.hp[0] = sim.cb.hpMax[0];
      g.centerOn(tx, ty);
    },
    [hx, hy, cx, cy],
  );
};

const zoomIn = async (wheelY = -450, notches = 3) => {
  await page.mouse.move(640, 360);
  for (let i = 0; i < notches; i++) {
    await page.mouse.wheel(0, wheelY);
    await page.waitForTimeout(220);
  }
};

const byId = (snap, id) => snap.find((n) => n.id === id) || null;
const screenOf = (x, y) => page.evaluate(([tx, ty]) => window.__game.tile(tx, ty), [x, y]);
const alive = (pt) => pt[0] >= -20 && pt[0] <= 1300 && pt[1] >= -20 && pt[1] <= 740;
const summary = (n) =>
  n
    ? {
        id: n.id,
        name: n.name,
        x: n.x,
        y: n.y,
        tile: [Math.floor(n.x), Math.floor(n.y)],
        phase: n.phase,
        activity: n.activity,
        anim: n.anim,
        moving: n.moving,
        talkWith: n.talkWith,
        bubble: n.bubble,
        routine: n.routine,
      }
    : null;

/** Run the sim until no NPC near the camera shows a speech bubble (clean label shot), then pause. */
const settleQuiet = async (cx, cy, timeoutMs) => {
  const deadline = Date.now() + timeoutMs;
  const isClear = (snap) => snap.every((n) => !n.bubble || Math.abs(n.x - cx) > 6 || Math.abs(n.y - cy) > 6);
  while (Date.now() < deadline) {
    await setPaused(false);
    let snap = await page.evaluate(() => window.__game.npcRoutines());
    let clear = false;
    for (let i = 0; i < 400; i++) {
      clear = isClear(snap);
      if (clear) break;
      await page.waitForTimeout(70);
      snap = await page.evaluate(() => window.__game.npcRoutines());
    }
    if (!clear) continue;
    await setPaused(true);
    snap = await page.evaluate(() => window.__game.npcRoutines());
    if (isClear(snap)) return true;
  }
  await setPaused(true);
  return false;
};

/** Run the sim until the target NPC shows a talk bubble, then pause. */
const waitBubble = async (id, timeoutMs) => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    await setPaused(false);
    for (let i = 0; i < 400; i++) {
      const snap = await page.evaluate(() => window.__game.npcRoutines());
      if (byId(snap, id)?.bubble) {
        await setPaused(true);
        const snap2 = await page.evaluate(() => window.__game.npcRoutines());
        if (byId(snap2, id)?.bubble) return true;
        await setPaused(false);
      }
      await page.waitForTimeout(70);
    }
  }
  await setPaused(true);
  return false;
};

const zoomInfo = async () => ({
  zoom: await page.evaluate(() => window.__game.zoom()),
  pxPerTile: await page.evaluate(() => {
    const g = window.__game;
    return g.tile(1, 0)[0] - g.tile(0, 0)[0];
  }),
});

const recordInfo = async (sc) => ({
  mapRecord: await page.evaluate((rid) => {
    const rec = (window.__game.sim.towns[0]?.def?.npcs ?? []).find((x) => x.id === rid);
    return rec ? { id: rec.id, name: rec.name, x: rec.x, y: rec.y, text: rec.text } : null;
  }, sc.id),
  recordAtTile: await page.evaluate(
    ([tx, ty]) => {
      const npcs = window.__game.sim.towns[0]?.def?.npcs ?? [];
      return npcs
        .filter((n) => n.x === tx && n.y === ty)
        .map((n) => ({ id: n.id ?? null, name: n.name, x: n.x, y: n.y, text: n.text }));
    },
    sc.record,
  ),
});

const staticScenes = ACTIVE.filter((s) => !s.targetTick);
const hours = [...new Set(staticScenes.map((s) => s.hour))];
for (const hour of hours) {
  try {
    await openMission('act4-world', hour);
    await zoomIn(-450, 3);
    const [fx, fy] = staticScenes.find((s) => s.hour === hour).cam;
    await placeHero(...pickHero(fx, fy), fx, fy);
    for (const sc of staticScenes.filter((s) => s.hour === hour)) {
      const key = sc.short.replace(/-/g, '_');
      try {
        await placeHero(sc.hero[0], sc.hero[1], sc.cam[0], sc.cam[1]);
        await frameOn(sc.cam[0], sc.cam[1]);
        await page.evaluate(() => window.__game.setNpcRoutineFlags(null));
        await page.waitForTimeout(120);
        const quiet = sc.waitBubble ? false : await settleQuiet(sc.cam[0], sc.cam[1] + 0.5, 34000);
        const bubbleShown = sc.waitBubble ? await waitBubble(sc.id, 34000) : false;
        await frameOn(sc.cam[0], sc.cam[1]);
        const snap = await page.evaluate(() => window.__game.npcRoutines());
        const n = byId(snap, sc.id);
        const scr = await screenOf(n?.x ?? sc.cam[0], (n?.y ?? sc.cam[1] + 0.5) - 0.9);
        const file = `npc-spawn-highcrest-${sc.short}.png`;
        report.scenes[key] = {
          id: sc.id,
          hour,
          capturedAt: await page.evaluate(() => window.__game.dayNight().clock),
          found: Boolean(n),
          quiet,
          bubbleShown,
          heroTile: sc.hero,
          heroPos: await page.evaluate(() => window.__game.posTiles(0)),
          snapshot: summary(n),
          screenCoords: scr,
          onScreen: alive(scr),
          frameCenter: sc.cam,
          ...(await zoomInfo()),
          ...(await recordInfo(sc)),
          drawnBubbles: await page.evaluate(() => window.__game.npcBubbles()),
          shot: file,
        };
        await shot(file);
      } catch (e) {
        report.scenes[`${key}Error`] = String(e);
      }
    }
  } catch (e) {
    report[`hour${hour}Error`] = String(e);
  }
}

// ---------------- Walk-transition scenes ----------------
for (const sc of ACTIVE.filter((s) => s.targetTick)) {
  const key = sc.short.replace(/-/g, '_');
  try {
    await openMission('act4-world', sc.openHour);
    await zoomIn(-450, 3);
    await setPaused(true);
    let clock = await page.evaluate(() => window.__game.sim.dayOffset + window.__game.sim.tick);
    while (clock < sc.targetTick) {
      const n = Math.min(125, sc.targetTick - clock);
      await page.evaluate((k) => window.__game.step(k), n);
      clock += n;
    }
    // unpause one frame so renderer.ambientTimeSec advances to the stepped clock, then pause again
    await setPaused(false);
    await page.waitForTimeout(110);
    await setPaused(true);
    await page.waitForTimeout(130);
    let snap = await page.evaluate(() => window.__game.npcRoutines());
    const n = byId(snap, sc.id);
    if (!n) throw new Error(`NPC ${sc.id} not found`);
    const cam = [n.x, n.y - 0.9];
    await placeHero(sc.hero[0], sc.hero[1], cam[0], cam[1]);
    await frameOn(cam[0], cam[1]);
    snap = await page.evaluate(() => window.__game.npcRoutines());
    const n2 = byId(snap, sc.id);
    const scr = await screenOf(n2?.x ?? cam[0], (n2?.y ?? cam[1]) - 0.9);
    const file = `npc-spawn-highcrest-${sc.short}.png`;
    report.scenes[key] = {
      id: sc.id,
      hour: sc.openHour,
      walkTransition: true,
      capturedAt: await page.evaluate(() => window.__game.dayNight().clock),
      targetTick: sc.targetTick,
      found: Boolean(n2),
      quiet: true,
      heroTile: sc.hero,
      heroPos: await page.evaluate(() => window.__game.posTiles(0)),
      snapshot: summary(n2),
      screenCoords: scr,
      onScreen: alive(scr),
      frameCenter: cam,
      ...(await zoomInfo()),
      ...(await recordInfo(sc)),
      drawnBubbles: await page.evaluate(() => window.__game.npcBubbles()),
      shot: file,
    };
    await shot(file);
  } catch (e) {
    report.scenes[`${key}Error`] = String(e);
  }
}

report.finishedAt = new Date().toISOString();
writeFileSync(reportFile, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ errors: report.errors, scenes: Object.keys(report.scenes), shots: report.shots }, null, 2));
await browser.close();
