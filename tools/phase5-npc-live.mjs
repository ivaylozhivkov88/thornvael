/**
 * Phase 5 live verification: story-driven routines for all 75 NPCs.
 * Captures town routines (morning / night), talk partners with bubbles, field NPCs and a
 * before/after quest-flag routine change on the real running game.
 * Run: node tools/phase5-npc-live.mjs --url=http://localhost:5294/thornvael/ --shots=docs/screenshots
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = arg('url', 'http://localhost:5294/thornvael/');
const shotsDir = arg('shots', 'docs/screenshots');
const reportFile = arg('report', '.planning/phase5-npc-live.json');
mkdirSync(shotsDir, { recursive: true });
mkdirSync('.planning', { recursive: true });

const report = { startedAt: new Date().toISOString(), scenes: {}, errors: { page: [], console: [] }, shots: [] };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
const page = await ctx.newPage();
page.on('pageerror', (e) => report.errors.page.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') report.errors.console.push(m.text()); });

const shot = async (name) => {
  await dismissDialogue();
  // The pause state draws a dimming veil over the world; capture with the sim running so the
  // screenshot shows the real day/night lighting (camera follow is disabled by frameOn).
  const wasPaused = await page.evaluate(() => Boolean(window.__game.paused?.()));
  if (wasPaused) {
    await setPaused(false);
    await page.waitForTimeout(450);
    await dismissDialogue();
  }
  await page.waitForTimeout(120);
  await page.screenshot({ path: join(shotsDir, name) });
  if (!report.shots.includes(name)) report.shots.push(name);
  if (wasPaused) {
    await setPaused(true);
    await dismissDialogue();
  }
};

const dismissDialogue = async () => {
  for (let round = 0; round < 8; round++) {
    for (let i = 0; i < 24; i++) {
      const acted = await page.evaluate(() => {
        const d = document.querySelector('#gothic-dialogue');
        if (d && !d.hidden) {
          const c = d.querySelector('.optional-choice-btn, .commander-choice-btn');
          if (c) { c.click(); return 'choice'; }
          const b = d.querySelector('.gothic-continue-btn');
          if (b) { b.click(); return 'continue'; }
          return 'dialogue';
        }
        const p = document.querySelector('#panel');
        if (p && !p.hidden) {
          const b = p.querySelector('button:not([disabled])');
          if (b) { b.click(); return 'panel'; }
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
  await page.keyboard.press('Pause');
  await page.waitForTimeout(250);
  if ((await cur()) === want) return true;
  await page.keyboard.press('p');
  await page.waitForTimeout(250);
  return (await cur()) === want;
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
  // The arrival/briefing scene opens after the hero is created; keep dismissing until it settles.
  for (let i = 0; i < 14; i++) {
    await dismissDialogue();
    await page.waitForTimeout(300);
  }
  await dismissDialogue();
  await setPaused(true);
  // Let a few unpaused frames render so the day/night lighting pass settles before freezing for steps.
  await setPaused(false);
  await page.waitForTimeout(450);
  await dismissDialogue();
  await setPaused(true);
  await dismissDialogue();
  await page.evaluate(() => {
    const sim = window.__game.sim;
    try { sim.explored?.fill(1); sim.visible?.fill(1); } catch {}
  });
}

async function revealAt(x, y) {
  const res = await page.evaluate(([tx, ty]) => {
    const g = window.__game;
    const sim = g.sim;
    try { sim.explored?.fill(1); sim.visible?.fill(1); } catch {}
    sim.place(0, tx, ty);
    sim.cb.hpMax[0] = Math.max(sim.cb.hpMax[0], 90000);
    sim.cb.hp[0] = sim.cb.hpMax[0];
    g.centerOn(tx + 0.5, ty + 0.5);
    try { g.step(1); } catch {}
    g.centerOn(tx + 0.5, ty + 0.5);
    return g.posTiles(0);
  }, [x, y]);
  await page.waitForTimeout(150);
  return res;
}

const zoomIn = async (wheelY = -500, notches = 2) => {
  await page.mouse.move(640, 360);
  for (let i = 0; i < notches; i++) await page.mouse.wheel(0, wheelY);
  await page.waitForTimeout(250);
};

const snapshot = async () => page.evaluate(() => window.__game.npcRoutines());

/** Frames a subject for a clean screenshot: reveals fog, centres the camera, forces a redraw. */
const frameOn = async (cx, cy) => {
  await page.evaluate(([x, y]) => {
    const g = window.__game;
    try { g.setCameraFollow?.(false); } catch {}
    try { g.sim.explored?.fill(1); g.sim.visible?.fill(1); } catch {}
    g.centerOn(x, y);
    if (g.paused?.()) {
      try { g.step(1); } catch {}
      g.centerOn(x, y);
    }
  }, [cx, cy]);
  await page.waitForTimeout(180);
};
const byId = (snap, id) => snap.find((n) => n.id === id) || null;
const logScene = (snap) => snap.filter((n) => n.routine).map((n) => ({
  id: n.id, x: n.x, y: n.y, phase: n.phase, activity: n.activity, anim: n.anim,
  moving: n.moving, talkWith: n.talkWith, bubble: n.bubble, change: n.change,
}));

async function waitLoaded(ids, ms = 15000) {
  const deadline = Date.now() + ms;
  while (Date.now() < deadline) {
    const loaded = await page.evaluate(() => window.__game.paket12Loaded());
    if (ids.every((u) => loaded.includes(u))) return loaded;
    await page.waitForTimeout(300);
  }
  return page.evaluate(() => window.__game.paket12Loaded());
}

async function waitForSnap(pred, ms = 20000, stepPaused = false) {
  const deadline = Date.now() + ms;
  let last = null;
  while (Date.now() < deadline) {
    const snap = await snapshot();
    last = snap;
    if (pred(snap)) return snap;
    if (stepPaused) await page.evaluate(() => { try { window.__game.step(5); } catch {} });
    await page.waitForTimeout(200);
  }
  return last;
}

// ---------------- Scene A: town morning routine (field + town NPCs) ----------------
try {
  await openMission('act1-world', 9);
  await revealAt(24, 16);
  await zoomIn(-400, 1);
  await waitLoaded(['paket12-045', 'paket12-046', 'paket12-047', 'paket12-048', 'paket12-078', 'paket12-096']);
  // Let a few sim steps run so walkers and activity clips settle.
  for (let i = 0; i < 6; i++) await page.evaluate(() => { try { window.__game.step(10); } catch {} });
  await page.waitForTimeout(300);
  await frameOn(27, 16.6);
  const snap = await snapshot();
  report.scenes.morning = {
    phase: byId(snap, 'npc-hobb-smith')?.phase,
    routineCount: snap.filter((n) => n.routine).length,
    hobb: byId(snap, 'npc-hobb-smith'),
    marta: byId(snap, 'npc-marta-alchemist'),
    garrick: byId(snap, 'npc-garrick-captain'),
    fenwick: byId(snap, 'npc-fenwick-ferryman'),
    vane: byId(snap, 'field-willow-deserter'),
    merrin: byId(snap, 'field-border-peddler'),
    tilda: byId(snap, 'field-ford-herbalist'),
    loaded: await page.evaluate(() => window.__game.paket12Loaded().length),
    npcs: logScene(snap),
  };
  await shot('phase5-town-morning-routine.png');
} catch (e) {
  report.scenes.morningError = String(e);
}

// ---------------- Scene B: same town at night (NPCs at their night POIs, idle) ----------------
try {
  await openMission('act1-world', 23.5);
  await revealAt(24, 16);
  await zoomIn(-400, 1);
  await waitLoaded(['paket12-045', 'paket12-046', 'paket12-047']);
  for (let i = 0; i < 4; i++) await page.evaluate(() => { try { window.__game.step(10); } catch {} });
  await page.waitForTimeout(300);
  await frameOn(27, 16.6);
  const snap = await snapshot();
  report.scenes.night = {
    phase: byId(snap, 'npc-hobb-smith')?.phase,
    hobb: byId(snap, 'npc-hobb-smith'),
    marta: byId(snap, 'npc-marta-alchemist'),
    garrick: byId(snap, 'npc-garrick-captain'),
    fenwick: byId(snap, 'npc-fenwick-ferryman'),
    allIdle: snap.filter((n) => n.routine && !n.moving).every((n) => n.anim === 'idle'),
    npcs: logScene(snap),
  };
  await shot('phase5-town-night-routine.png');
} catch (e) {
  report.scenes.nightError = String(e);
}

// ---------------- Scene C: talk Hobb <-> Marta at the smithy (midday) ----------------
try {
  await openMission('act1-world', 12);
  await revealAt(29, 16);
  await zoomIn(-500, 1);
  await waitLoaded(['paket12-045', 'paket12-046']);
  await setPaused(false);
  let snap = await waitForSnap((s) => {
    const a = byId(s, 'npc-hobb-smith');
    const b = byId(s, 'npc-marta-alchemist');
    return a?.talkWith === 'npc-marta-alchemist' && b?.talkWith === 'npc-hobb-smith' && a?.bubble && b?.bubble;
  }, 35000, false);
  await page.evaluate(() => { try { window.__game.step(1); } catch {} });
  await page.waitForTimeout(120);
  await frameOn(31.2, 15.25);
  report.scenes.talkHobbMarta = {
    hobb: byId(snap, 'npc-hobb-smith'),
    marta: byId(snap, 'npc-marta-alchemist'),
    drawnBubbles: await page.evaluate(() => window.__game.npcBubbles()),
  };
  await shot('phase5-talk-hobb-marta.png');
} catch (e) {
  report.scenes.talkHobbMartaError = String(e);
}

// ---------------- Scene D: talk Bram <-> Zahra at the archive (midday, act 2 world) ----------------
try {
  await openMission('act2-world', 12);
  await revealAt(20, 15);
  await zoomIn(-500, 1);
  await waitLoaded(['paket12-049', 'paket12-050', 'paket12-051']);
  await setPaused(false);
  let snap = await waitForSnap((s) => {
    const a = byId(s, 'npc-bram-quartermaster');
    const b = byId(s, 'npc-zahra-scholar');
    return a?.talkWith === 'npc-zahra-scholar' && b?.talkWith === 'npc-bram-quartermaster' && a?.bubble && b?.bubble;
  }, 35000, false);
  await page.evaluate(() => { try { window.__game.step(1); } catch {} });
  await page.waitForTimeout(120);
  await frameOn(22.2, 13.75);
  report.scenes.talkBramZahra = { bram: byId(snap, 'npc-bram-quartermaster'), zahra: byId(snap, 'npc-zahra-scholar') };
  await shot('phase5-talk-bram-zahra.png');
} catch (e) {
  report.scenes.talkBramZahraError = String(e);
}

// ---------------- Scene E: field NPCs at their field POIs (morning, act 1 world) ----------------
try {
  await openMission('act1-world', 10);
  await revealAt(32, 21);
  await zoomIn(-400, 1);
  await waitLoaded(['paket12-088', 'paket12-078', 'paket12-096', 'paket12-101']);
  for (let i = 0; i < 6; i++) await page.evaluate(() => { try { window.__game.step(10); } catch {} });
  await page.waitForTimeout(300);
  await frameOn(32, 21.5);
  const snap = await snapshot();
  const fieldIds = ['field-willow-deserter', 'field-greywood-sawyer', 'field-ford-herbalist', 'field-surveyor-hal', 'field-foreman-durn', 'field-border-peddler', 'field-bridge-tinker'];
  report.scenes.field = {
    phase: byId(snap, 'field-willow-deserter')?.phase,
    daylight: await page.evaluate(() => window.__game.sim.daylight),
    field: fieldIds.map((id) => byId(snap, id)),
    npcs: logScene(snap).filter((n) => n.id.startsWith('field-')),
  };
  await shot('phase5-field-npc-routine.png');
} catch (e) {
  report.scenes.fieldError = String(e);
}

// ---------------- Scene F: before/after a quest flag (Hobb pay-disks-returned + Vane sq50) ----------------
try {
  await openMission('act1-world', 8);
  await revealAt(22, 16);
  await zoomIn(-400, 1);
  await waitLoaded(['paket12-045', 'paket12-096']);
  for (let i = 0; i < 6; i++) await page.evaluate(() => { try { window.__game.step(10); } catch {} });
  await page.waitForTimeout(300);
  await frameOn(22, 16.5);
  const before = await snapshot();
  report.scenes.changeBefore = {
    hobb: byId(before, 'npc-hobb-smith'),
    vane: byId(before, 'field-willow-deserter'),
  };
  await shot('phase5-quest-change-before.png');

  // Toggle the debug routine flags: the same flag names written by the real quest rewards
  // (sq57 pay-disks-returned, sq50 quest completion, sq59 flag_refugees_paid).
  await page.evaluate(() => {
    window.__game.setNpcRoutineFlags({
      'pay-disks-returned': true,
      'quest:sq50-peat-spade-salvage': true,
      'flag_refugees_paid': true,
    });
  });
  await setPaused(false);
  let snap;
  await waitForSnap((s) => {
    const h = byId(s, 'npc-hobb-smith');
    const v = byId(s, 'field-willow-deserter');
    return h?.change && v?.change && h.phase === 'morning' && v.phase === 'morning' && (h.bubble || v.bubble);
  }, 40000, false);
  await frameOn(21, 16.6);
  snap = await snapshot();
  report.scenes.changeAfter = {
    hobb: byId(snap, 'npc-hobb-smith'),
    vane: byId(snap, 'field-willow-deserter'),
    merrin: byId(snap, 'field-border-peddler'),
    anyBubbles: snap.filter((n) => n.bubble).map((n) => ({ id: n.id, bubble: n.bubble, phase: n.phase })),
  };
  await shot('phase5-quest-change-after.png');
} catch (e) {
  report.scenes.changeError = String(e);
}

report.finishedAt = new Date().toISOString();
writeFileSync(reportFile, JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  shots: report.shots,
  errors: report.errors,
  morning: report.scenes.morning && { phase: report.scenes.morning.phase, hobb: report.scenes.morning.hobb, vane: report.scenes.morning.vane },
  night: report.scenes.night && { phase: report.scenes.night.phase, hobb: report.scenes.night.hobb, allIdle: report.scenes.night.allIdle },
  talkHobbMarta: report.scenes.talkHobbMarta,
  talkBramZahra: report.scenes.talkBramZahra,
  field: report.scenes.field && { phase: report.scenes.field.phase, field: report.scenes.field.field },
  changeBefore: report.scenes.changeBefore,
  changeAfter: report.scenes.changeAfter,
}, null, 2));
await browser.close();
