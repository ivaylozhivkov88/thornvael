/**
 * Live verification for Oakhaven (Act 3) NPC spawn — 24.12.2026.
 * Captures all 20 spawned NPCs (15 town + 5 field) live in act3-world with their map record,
 * routine position/phase/activity, name label and (where the phase has a talk) a speech bubble.
 * Run: node tools/npc-spawn-oakhaven-live.mjs --url=http://localhost:5309/thornvael/ --shots=docs/screenshots
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = arg('url', 'http://localhost:5309/thornvael/');
const shotsDir = arg('shots', 'docs/screenshots');
const reportFile = arg('report', '.planning/npc-spawn-oakhaven-live.json');
mkdirSync(shotsDir, { recursive: true });
mkdirSync('.planning', { recursive: true });

// hero placement candidates far from the framed NPC (known walkable POI tiles)
const HERO_TILES = [
  [26, 33],
  [18, 27],
  [38, 14],
  [14, 30],
  [35, 35],
  [22, 13],
];
const pickHero = (cx, cy) => HERO_TILES.find(([x, y]) => Math.max(Math.abs(x - cx), Math.abs(y - cy)) >= 10) ?? [26, 33];

// One scene per spawned NPC: hour, camera centre (tile coords), record tile, whether to wait for a talk bubble.
const SCENES = [
  { id: 'npc-sera-healer', short: 'sera-healer', hour: 9, cam: [38.5, 13], record: [38, 14], hero: [38, 17] },
  { id: 'field-oakhaven-surgeon', short: 'oakhaven-surgeon', hour: 9, cam: [38.5, 13], record: [38, 13], hero: [38, 17] },
  { id: 'npc-pip-mudlark', short: 'pip-mudlark', hour: 9, cam: [35.5, 34], record: [35, 34], hero: [35, 38] },
  { id: 'npc-mara-captain', short: 'mara-captain', hour: 9, cam: [14.5, 29], record: [15, 30], hero: [14, 33] },
  { id: 'npc-rolf-gunner', short: 'rolf-gunner', hour: 9, cam: [14.5, 29], record: [16, 12], hero: [14, 33] },
  { id: 'npc-aldric-bailiff', short: 'aldric-bailiff', hour: 12, cam: [22.5, 12], record: [32, 13], hero: [20, 16] },
  { id: 'npc-elowen-scholar', short: 'elowen-scholar', hour: 19, cam: [38.5, 14.5], record: [22, 13], hero: [38, 18] },
  { id: 'npc-wellwright-maren', short: 'wellwright-maren', hour: 12, cam: [26.5, 15], record: [26, 16], hero: [26, 19] },
  { id: 'npc-venn-pilot', short: 'venn-pilot', hour: 12, cam: [26.5, 32], record: [26, 33], hero: [24, 30] },
  { id: 'npc-orin-artificer', short: 'orin-artificer', hour: 12, cam: [26.5, 32], record: [26, 15], hero: [24, 30] },

  { id: 'npc-kors-shipwright', short: 'kors-shipwright', hour: 12, cam: [32.5, 26], record: [32, 26], hero: [34, 24] },
  { id: 'npc-odo-shipwright', short: 'odo-shipwright', hour: 12, cam: [32.5, 26], record: [33, 27], hero: [34, 24] },
  { id: 'npc-lyra-warden', short: 'lyra-warden', hour: 15, cam: [32.5, 12], record: [32, 12], hero: [32, 16] },
  { id: 'npc-corin-scout', short: 'corin-scout', hour: 15, cam: [32.5, 12], record: [33, 28], hero: [32, 16] },
  { id: 'npc-tobb-sapper', short: 'tobb-sapper', hour: 9, cam: [26.5, 15], record: [30, 30], hero: [26, 19] },
  { id: 'field-riverlock-keeper', short: 'riverlock-keeper', hour: 15, cam: [30.5, 29], record: [30, 29], hero: [32, 33] },
  { id: 'field-harbor-firewarden', short: 'harbor-firewarden', hour: 15, cam: [14.5, 29], record: [15, 29], hero: [14, 33] },
  { id: 'field-harbor-pilot', short: 'harbor-pilot', hour: 15, cam: [14.5, 29], record: [39, 15], hero: [14, 33] },
  { id: 'field-salt-corporal', short: 'salt-corporal', hour: 15, cam: [14.5, 29], record: [13, 30], hero: [14, 33] },
];

// Phase-transition walk captures (night 22:00): Kors/Odo walk to the drydock from the north,
// Toren walks to the drill-yard — their labels are readable on the open street, whereas at their
// home POIs the label spot is covered by the atlas-overlay building/prop art (pre-existing z-order).
const WALK_SCENES = [
  { id: 'npc-toren-master', short: 'toren-master', hour: 20, tick: 20020, cam: [17.5, 20.0], record: [18, 27], hero: [17, 23] },
];

const onlyArg = arg('only', '').split(',').filter(Boolean);
const ACTIVE = onlyArg.length ? SCENES.filter((s) => onlyArg.includes(s.short)) : SCENES;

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

const zoomInfo = async () => ({
  zoom: await page.evaluate(() => window.__game.zoom()),
  pxPerTile: await page.evaluate(() => {
    const g = window.__game;
    return g.tile(1, 0)[0] - g.tile(0, 0)[0];
  }),
});

const hours = [...new Set(ACTIVE.map((s) => s.hour))];
for (const hour of hours) {
  try {
    await openMission('act3-world', hour);
    await zoomIn(-450, 3);
    const [fx, fy] = ACTIVE.find((s) => s.hour === hour).cam;
    await placeHero(...pickHero(fx, fy), fx, fy);
    for (const sc of ACTIVE.filter((s) => s.hour === hour)) {
      const key = sc.short.replace(/-/g, '_');
      try {
        await placeHero(sc.hero[0], sc.hero[1], sc.cam[0], sc.cam[1]);
        await frameOn(sc.cam[0], sc.cam[1]);
        await page.evaluate(() => window.__game.setNpcRoutineFlags(null));
        await page.waitForTimeout(120);
        const quiet = await settleQuiet(sc.cam[0], sc.cam[1] + 0.5, 34000);
        await frameOn(sc.cam[0], sc.cam[1]);
        const snap = await page.evaluate(() => window.__game.npcRoutines());
        const n = byId(snap, sc.id);
        const scr = await screenOf(n?.x ?? sc.cam[0], (n?.y ?? sc.cam[1] + 0.5) - 0.9);
        const file = `npc-spawn-oakhaven-${sc.short}.png`;
        report.scenes[key] = {
          id: sc.id,
          hour,
          found: Boolean(n),
          quiet,
          heroTile: sc.hero,
          heroPos: await page.evaluate(() => window.__game.posTiles(0)),
          snapshot: summary(n),
          screenCoords: scr,
          onScreen: alive(scr),
          frameCenter: sc.cam,
          ...(await zoomInfo()),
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


// ---------------- Walk-transition scenes (night phase change 22:00) ----------------
// Labels at the drydock/drill-yard/ward-hall home POIs sit under atlas-overlay building/prop art
// (marks layer is below the overlay ground layer — pre-existing engine draw order). At the 22:00
// night transition Kors/Odo walk in from the north and Toren from the south over open street;
// their name labels are visible there. Capture live during that walk window.
const walkActive = WALK_SCENES.filter((s) => !onlyArg.length || onlyArg.includes(s.short));
if (walkActive.length) {
  try {
    await openMission('act3-world', 20);
    await zoomIn(-450, 3);
    await setPaused(true);
    const targetTick = walkActive[0].tick;
    let clock = await page.evaluate(() => window.__game.sim.dayOffset + window.__game.sim.tick);
    while (clock < targetTick) {
      const n = Math.min(125, targetTick - clock);
      await page.evaluate((k) => window.__game.step(k), n);
      clock += n;
    }
    // unpause one frame so renderer.ambientTimeSec advances to the stepped tick, then pause again
    await setPaused(false);
    await page.waitForTimeout(120);
    await setPaused(true);
    await page.waitForTimeout(150);
    for (const sc of walkActive) {
      const key = sc.short.replace(/-/g, '_');
      try {
        await placeHero(sc.hero[0], sc.hero[1], sc.cam[0], sc.cam[1]);
        await frameOn(sc.cam[0], sc.cam[1]);
        await page.evaluate(() => window.__game.setNpcRoutineFlags(null));
        await page.waitForTimeout(150);
        const snap = await page.evaluate(() => window.__game.npcRoutines());
        const n = byId(snap, sc.id);
        const scr = await screenOf(n?.x ?? sc.cam[0], (n?.y ?? sc.cam[1] + 0.5) - 0.9);
        const file = `npc-spawn-oakhaven-${sc.short}.png`;
        report.scenes[key] = {
          id: sc.id,
          hour: 22,
          walkTransition: true,
          quiet: true,
          heroTile: sc.hero,
          heroPos: await page.evaluate(() => window.__game.posTiles(0)),
          found: Boolean(n),
          snapshot: summary(n),
          screenCoords: scr,
          onScreen: alive(scr),
          frameCenter: sc.cam,
          ...(await zoomInfo()),
          mapRecord: await page.evaluate((rid) => {
            const rec = (window.__game.sim.towns[0]?.def?.npcs ?? []).find((x) => x.id === rid);
            return rec ? { id: rec.id, name: rec.name, x: rec.x, y: rec.y, text: rec.text } : null;
          }, sc.id),
          recordAtTile: await page.evaluate(
            ([tx, ty]) => {
              const npcs = window.__game.sim.towns[0]?.def?.npcs ?? [];
              return npcs.filter((n) => n.x === tx && n.y === ty).map((n) => ({ id: n.id ?? null, name: n.name, x: n.x, y: n.y, text: n.text }));
            },
            sc.record,
          ),
          drawnBubbles: await page.evaluate(() => window.__game.npcBubbles()),
          shot: file,
        };
        await shot(file);
      } catch (e) {
        report.scenes[`${key}Error`] = String(e);
      }
    }
  } catch (e) {
    report.walkError = String(e);
  }
}

report.finishedAt = new Date().toISOString();
writeFileSync(reportFile, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ errors: report.errors, scenes: Object.keys(report.scenes), shots: report.shots }, null, 2));
await browser.close();
