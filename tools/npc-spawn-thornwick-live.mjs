/**
 * Live verification for Thornwick (Act 1) blocked-NPC spawn — 24.12.2026.
 * Spawned: npc-dunstan-innkeeper at tavern (10,11) on act1-world.
 * BLOCKED: npc-marlow-reeve (12,13), npc-edda-miller (26,13), npc-vaelen-arcanist (22,14)
 * — their home POI tiles are occupied by legacy role records; the probe captures the
 * occupants honestly instead of faking a spawn.
 * Run: node tools/npc-spawn-thornwick-live.mjs --url=http://localhost:5307/thornvael/ --shots=docs/screenshots
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = arg('url', 'http://localhost:5307/thornvael/');
const shotsDir = arg('shots', 'docs/screenshots');
const reportFile = arg('report', '.planning/npc-spawn-thornwick-live.json');
mkdirSync(shotsDir, { recursive: true });
mkdirSync('.planning', { recursive: true });

const report = { startedAt: new Date().toISOString(), scenes: {}, errors: { page: [], console: [] }, shots: [] };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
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
    await page.waitForTimeout(350);
    const still = await page.evaluate(() => Boolean(document.querySelector('#gothic-dialogue:not([hidden])')));
    if (!still) return;
  }
};

const setPaused = async (want) => {
  const cur = () => page.evaluate(() => Boolean(window.__game.paused?.()));
  if ((await cur()) === want) return true;
  await page.keyboard.press('p');
  await page.waitForTimeout(250);
  return (await cur()) === want;
};

const shot = async (name, withStep = true) => {
  await dismissDialogue();
  if (withStep) {
    await page.evaluate(() => {
      try {
        window.__game.step(1);
      } catch {}
    });
  }
  await page.waitForTimeout(160);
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
  await setPaused(false);
  await page.waitForTimeout(450);
  await dismissDialogue();
  await setPaused(true);
  await dismissDialogue();
  await page.evaluate(() => {
    const sim = window.__game.sim;
    try {
      sim.explored?.fill(1);
      sim.visible?.fill(1);
    } catch {}
  });
}

async function revealAt(x, y) {
  const res = await page.evaluate(
    ([tx, ty]) => {
      const g = window.__game;
      const sim = g.sim;
      try {
        sim.explored?.fill(1);
        sim.visible?.fill(1);
      } catch {}
      sim.place(0, tx, ty);
      sim.cb.hpMax[0] = Math.max(sim.cb.hpMax[0], 90000);
      sim.cb.hp[0] = sim.cb.hpMax[0];
      g.centerOn(tx + 0.5, ty + 0.5);
      try {
        g.step(1);
      } catch {}
      g.centerOn(tx + 0.5, ty + 0.5);
      return g.posTiles(0);
    },
    [x, y],
  );
  await page.waitForTimeout(150);
  return res;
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

const zoomIn = async (wheelY = -450, notches = 2) => {
  await page.mouse.move(640, 360);
  for (let i = 0; i < notches; i++) {
    await page.mouse.wheel(0, wheelY);
    await page.waitForTimeout(220);
  }
};

const byId = (snap, id) => snap.find((n) => n.id === id) || null;
const screenOf = (x, y) => page.evaluate(([tx, ty]) => window.__game.tile(tx, ty), [x, y]);
const alive = (pt) => pt[0] >= 0 && pt[0] <= 1280 && pt[1] >= 0 && pt[1] <= 720;
const legacyAt = (x, y) =>
  page.evaluate(
    ([tx, ty]) => {
      const npcs = window.__game.sim.towns[0]?.def?.npcs ?? [];
      return npcs.filter((n) => n.x === tx && n.y === ty).map((n) => ({ id: n.id ?? null, name: n.name, x: n.x, y: n.y, text: n.text }));
    },
    [x, y],
  );
const summary = (n) =>
  n
    ? {
        id: n.id,
        name: n.name,
        x: n.x,
        y: n.y,
        phase: n.phase,
        activity: n.activity,
        anim: n.anim,
        moving: n.moving,
        talkWith: n.talkWith,
        bubble: n.bubble,
        change: n.change,
        routine: n.routine,
      }
    : null;

// ---------------- Scene 1: Dunstan morning at the tavern (10,11), routine active ----------------
try {
  await openMission('act1-world', 9);
  await revealAt(9, 12);
  await zoomIn(-450, 2);
  await page.evaluate(() => {
    for (let i = 0; i < 6; i++) {
      try {
        window.__game.step(10);
      } catch {}
    }
  });
  await frameOn(10.5, 11.75);
  const snap = await page.evaluate(() => window.__game.npcRoutines());
  const dunstan = byId(snap, 'npc-dunstan-innkeeper');
  const dScreen = await screenOf(dunstan?.x ?? 10.5, (dunstan?.y ?? 11.5) - 0.9);
  report.scenes.dunstanMorning = {
    id: 'npc-dunstan-innkeeper',
    found: Boolean(dunstan),
    snapshot: summary(dunstan),
    screenCoords: dScreen,
    onScreen: alive(dScreen),
    legacyAtTile: await legacyAt(10, 11),
    hubAtTile: await page.evaluate(() =>
      (window.__game.sim.towns[0]?.hubNpcs ?? [])
        .filter((n) => Math.abs(n.x - 10) <= 1 && Math.abs(n.y - 11) <= 1)
        .map((n) => ({ id: n.id, name: n.name, x: n.x, y: n.y })),
    ),
    shot: 'npc-spawn-thornwick-dunstan-innkeeper-morning.png',
  };
  await shot('npc-spawn-thornwick-dunstan-innkeeper-morning.png');
} catch (e) {
  report.scenes.dunstanMorningError = String(e);
}

// ---------------- Scene 2: Dunstan evening at the tavern — routine talk bubble with Fenwick ----------------
try {
  await openMission('act1-world', 19);
  await revealAt(9, 12);
  await zoomIn(-400, 1);
  await frameOn(10.5, 11.05);
  await setPaused(false);
  const deadline = Date.now() + 45000;
  let snap = await page.evaluate(() => window.__game.npcRoutines());
  while (Date.now() < deadline) {
    const d = byId(snap, 'npc-dunstan-innkeeper');
    if (d?.bubble && d.phase === 'evening') break;
    await page.waitForTimeout(200);
    snap = await page.evaluate(() => window.__game.npcRoutines());
  }
  await frameOn(10.5, 11.15);
  snap = await page.evaluate(() => window.__game.npcRoutines());
  const dunstan = byId(snap, 'npc-dunstan-innkeeper');
  const fenwick = byId(snap, 'npc-fenwick-ferryman');
  const dScreen = await screenOf(dunstan?.x ?? 10.5, (dunstan?.y ?? 11.5) - 0.9);
  report.scenes.dunstanEvening = {
    id: 'npc-dunstan-innkeeper',
    found: Boolean(dunstan),
    snapshot: summary(dunstan),
    fenwick: summary(fenwick),
    screenCoords: dScreen,
    onScreen: alive(dScreen),
    drawnBubbles: await page.evaluate(() => window.__game.npcBubbles()),
    shot: 'npc-spawn-thornwick-dunstan-innkeeper.png',
  };
  await shot('npc-spawn-thornwick-dunstan-innkeeper.png', false);
  await setPaused(true);
} catch (e) {
  report.scenes.dunstanEveningError = String(e);
}

// ---------------- Scene 3: BLOCKED home POIs — legacy role occupant on the tile ----------------
try {
  await openMission('act1-world', 9);
  const blockedScenes = [
    { id: 'npc-marlow-reeve', tile: [12, 13], hero: [12, 14], cam: [12.4, 13.2], shot: 'npc-spawn-thornwick-blocked-marlow-reeve.png' },
    { id: 'npc-edda-miller', tile: [26, 13], hero: [26, 14], cam: [26.2, 13.2], shot: 'npc-spawn-thornwick-blocked-edda-miller.png' },
    { id: 'npc-vaelen-arcanist', tile: [22, 14], hero: [22, 15], cam: [22.2, 14.2], shot: 'npc-spawn-thornwick-blocked-vaelen-arcanist.png' },
  ];
  report.scenes.blocked = {};
  let zoomed = false;
  for (const b of blockedScenes) {
    await revealAt(b.hero[0], b.hero[1]);
    if (!zoomed) {
      await zoomIn(-450, 2);
      zoomed = true;
    }
    await page.evaluate(() => {
      for (let i = 0; i < 4; i++) {
        try {
          window.__game.step(10);
        } catch {}
      }
    });
    await frameOn(b.cam[0], b.cam[1]);
    const s = await page.evaluate(() => window.__game.npcRoutines());
    const occupant = (await legacyAt(b.tile[0], b.tile[1]))[0] ?? null;
    const scr = await screenOf(b.tile[0] + 0.5, b.tile[1] - 0.9);
    report.scenes.blocked[b.id] = {
      id: b.id,
      spawnedById: Boolean(byId(s, b.id)),
      legacyOccupant: occupant,
      legacyLabelVisible: Boolean(occupant),
      screenCoords: scr,
      onScreen: alive(scr),
      snapshotMatchingName: s
        .filter((n) => occupant && n.name === occupant.name)
        .map((n) => ({ id: n.id, name: n.name, x: n.x, y: n.y, routine: n.routine, phase: n.phase })),
      shot: b.shot,
    };
    await shot(b.shot);
  }
} catch (e) {
  report.scenes.blockedError = String(e);
}

report.finishedAt = new Date().toISOString();
writeFileSync(reportFile, JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
