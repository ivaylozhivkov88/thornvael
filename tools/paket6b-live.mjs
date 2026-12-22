/**
 * Slice B (paket 5+6 enemies) live probe.
 * Opens one real macro map per act on a production preview build, finds a cluster of
 * paket-6 animated enemies, teleports the hero next to it (debug bridge), issues a real
 * click order and steps the paused simulation to capture the new enemy art in combat.
 *
 * Run: node tools/paket6b-live.mjs --act=1 --mission=map1-border-fords --url=http://127.0.0.1:5264/thornvael/ --out=<dir> --shots=docs/screenshots --tag=act1
 */
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const mission = arg('mission', 'map1-border-fords');
const act = arg('act', '1');
const base = arg('url', 'http://127.0.0.1:5264/thornvael/');
const outDir = arg('out', '.planning/paket6b-live');
const shotsDir = arg('shots', '');
const tag = arg('tag', `act${act}`);
mkdirSync(outDir, { recursive: true });
if (shotsDir) mkdirSync(shotsDir, { recursive: true });

const findChromium = () => {
  if (process.env.PW_CHROMIUM) return process.env.PW_CHROMIUM;
  const home = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright');
  if (!existsSync(home)) return undefined;
  // Prefer the full Chromium build over chrome-headless-shell: the shell exhausts its
  // network service (ERR_INSUFFICIENT_RESOURCES on asset requests) on this machine.
  for (const dir of readdirSync(home).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
    const exe = join(home, dir, 'chrome-win64', 'chrome.exe');
    if (existsSync(exe)) return exe;
  }
  for (const dir of readdirSync(home).filter((n) => n.startsWith('chromium_headless_shell-')).sort().reverse()) {
    const exe = join(home, dir, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
    if (existsSync(exe)) return exe;
  }
  return undefined;
};

const report = { act, mission, startedAt: new Date().toISOString(), shots: [], errors: [], clipsSeen: {} };
const exe = findChromium();
const browser = await chromium.launch({
  headless: true,
  ...(exe ? { executablePath: exe } : {}),
  args: exe && exe.endsWith('chrome.exe') ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [],
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
const page = await ctx.newPage();
const pageErrors = [];
const consoleErrors = [];
page.on('pageerror', (e) => pageErrors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });

const clearPopups = async () => {
  for (let i = 0; i < 18; i++) {
    const dlg = page.locator('#gothic-dialogue:not([hidden])');
    if (await dlg.count().catch(() => 0)) {
      const choice = page.locator('.optional-choice-btn:visible').first();
      if (await choice.count().catch(() => 0)) await choice.click({ timeout: 1200 }).catch(() => {});
      else {
        const next = page.locator('#gothic-dialogue button:visible').last();
        if (await next.count().catch(() => 0)) await next.click({ timeout: 1200 }).catch(() => {});
        else await page.evaluate(() => window.__game?.mission?.advanceDialogue?.()).catch(() => {});
      }
      await page.waitForTimeout(180);
      continue;
    }
    const open = await page.evaluate(() => Boolean(window.__game?.mission?.isDialogueOpen?.()));
    if (open) {
      await page.evaluate(() => window.__game.mission.advanceDialogue?.()).catch(() => {});
      await page.waitForTimeout(160);
      continue;
    }
    const panel = page.locator('#panel:visible');
    if (await panel.count().catch(() => 0)) {
      const choice = page.locator('#panel:visible #panel-choices button:visible').first();
      if (await choice.count().catch(() => 0)) await choice.click({ timeout: 1200 }).catch(() => {});
      else await page.locator('#panel:visible #panel-close:visible').first().click({ timeout: 1200 }).catch(() => {});
      await page.waitForTimeout(140);
      continue;
    }
    break;
  }
};

const shot = async (name) => {
  if (!shotsDir) return;
  const path = join(shotsDir, name);
  await page.screenshot({ path });
  report.shots.push(name);
};

const snap = () =>
  page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    const out = [];
    for (let i = 0; i < sim.count; i++) {
      if (sim.team[i] === 0 || sim.cb.hp[i] <= 0) continue;
      const art = g.unitArt(i);
      if (!art) continue;
      const p = g.unitScreen(i);
      const [x, y] = g.posTiles(i);
      out.push({
        id: i, family: sim.cb.family[i], kind: sim.cb.kind[i], x: +x.toFixed(2), y: +y.toFixed(2),
        hp: sim.cb.hp[i],
        onScreen: !!p,
        pose: g.animation(i),
        art: { type: art.kind ?? (art.hero16 ? 'unit16' : 'unit'), unit: art.unit, resolvedClip: art.resolvedClip, frame: art.frame, frameRel: art.frameRel, facing: art.facing, fallback: art.fallback },
      });
    }
    return out;
  });

try {
  const url = `${base}?mission=${mission}&hero=warrior,m,medium&playtest=1`;
  report.url = url;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 180000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 180000 });
  for (let i = 0; i < 60; i++) {
    await clearPopups();
    const ready = await page.evaluate(() => Boolean(window.__game?.sim?.hero));
    if (ready) break;
    await page.waitForTimeout(250);
  }
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 30000 });
  await page.waitForFunction(() => (window.__game?.sim?.tick ?? 0) >= 1, null, { timeout: 30000 });
  await page.waitForTimeout(500);
  await clearPopups();
  await page.waitForTimeout(300);
  await clearPopups();
  report.dialogueAfterClear = await page.evaluate(() => ({
    open: Boolean(window.__game?.mission?.isDialogueOpen?.()),
    panel: Boolean(document.querySelector('#gothic-dialogue:not([hidden])')),
  }));
  report.zoom = await page.evaluate(() => window.__game.zoom());
  report.heroArt = await page.evaluate(() => window.__game.unitArt(0));

  // Pause for deterministic stepping (real input handler, same approach as e2e combat spec).
  await page.locator('#btn-controls').click({ timeout: 5000 }).catch(() => {});
  await page.keyboard.press('Pause');
  await page.waitForTimeout(200);
  report.paused = await page.evaluate(() => window.__game.paused());
  if (!report.paused) {
    await page.mouse.click(640, 360);
    await page.keyboard.press('Pause');
    await page.waitForTimeout(200);
    report.paused = await page.evaluate(() => window.__game.paused());
  }

  // List mapped enemies and pick the densest cluster (within 7 tiles) of paket-6 art units.
  report.setup = await page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    const mapped = [];
    for (let i = 0; i < sim.count; i++) {
      if (sim.team[i] === 0 || sim.cb.hp[i] <= 0) continue;
      const art = g.unitArt(i);
      if (art?.kind !== 'paket6-enemy') continue;
      const [x, y] = g.posTiles(i);
      mapped.push({ id: i, family: sim.cb.family[i], x, y });
    }
    const famCounts = {};
    for (const m of mapped) famCounts[m.family] = (famCounts[m.family] || 0) + 1;
    let best = null;
    for (const seed of mapped) {
      const near = mapped.filter((m) => Math.hypot(m.x - seed.x, m.y - seed.y) <= 7);
      const families = [...new Set(near.map((m) => m.family))];
      const score = near.length * 2 + families.length * 3;
      if (!best || score > best.score) best = { seed, near, families, score };
    }
    if (!best) return { mapped: 0, famCounts };
    // Place the hero on a nearby passable tile (sim.place is the debug teleport, real orders after).
    const map = sim.map;
    const mw = map.w;
    const blocked = (tx, ty) => {
      if (tx < 1 || ty < 1 || tx >= map.w - 1 || ty >= map.h - 1) return true;
      const t = map.terrain[ty * mw + tx];
      return map.blocked && map.blocked[ty * mw + tx] ? true : t === 1 || t === 2 || t === 7 || t === 8;
    };
    let spot = null;
    outer: for (const r of [4, 5, 3, 6, 2]) {
      for (const [dx, dy] of [[-r, 0], [r, 0], [0, -r], [0, r], [-r, -1], [-r, 1], [r, -1], [r, 1], [-1, -r], [1, -r], [-1, r], [1, r]]) {
        const tx = Math.round(best.seed.x) + dx;
        const ty = Math.round(best.seed.y) + dy;
        if (!blocked(tx, ty)) { spot = [tx, ty]; break outer; }
      }
    }
    if (!spot) spot = [Math.round(best.seed.x), Math.round(best.seed.y)];
    sim.place(0, spot[0], spot[1]);
    try { sim.explored?.fill(1); sim.visible?.fill(1); } catch {}
    sim.cb.hpMax[0] = Math.max(sim.cb.hpMax[0], 600);
    sim.cb.hp[0] = sim.cb.hpMax[0];
    g.centerOn(spot[0] + 0.5, spot[1] + 0.5);
    return {
      mapped: mapped.length, famCounts,
      cluster: { seed: best.seed, nearCount: best.near.length, families: best.families, spot },
    };
  });

  // Real hero selection click + a couple of steps so the camera settles on the new spot.
  await page.waitForTimeout(300);
  const heroPoint = await page.evaluate(() => window.__game.unitScreen(0));
  report.heroPoint = heroPoint;
  if (heroPoint) await page.mouse.click(heroPoint[0], heroPoint[1]);
  await page.evaluate(() => window.__game.step(6));
  await page.waitForTimeout(350);
  // Let the opening dispatch cards (timeout 6.5 s each) clear so the world is unobstructed.
  await page.waitForFunction(() => !document.querySelector('#mission-dispatch .mission-dispatch-card'), null, { timeout: 25000 }).catch(() => {});
  await page.waitForTimeout(250);
  const before = await snap();
  report.before = before.filter((u) => u.onScreen).slice(0, 14);
  report.beforeIds = before.filter((u) => u.onScreen).map((u) => u.id);
  report.selectedBefore = await page.evaluate(() => window.__game.selected());
  await shot(`paket6-b-${tag}-enemies.png`);

  // Pick the closest on-screen mapped enemy as the real attack target.
  const targetId = await page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    const [hx, hy] = g.posTiles(0);
    let best = null;
    for (const u of [...g.selected()]) void u;
    for (let i = 0; i < sim.count; i++) {
      if (sim.team[i] === 0 || sim.cb.hp[i] <= 0) continue;
      if (g.unitArt(i)?.kind !== 'paket6-enemy') continue;
      const p = g.unitScreen(i);
      if (!p || p[0] < 40 || p[1] < 40 || p[0] > 1240 || p[1] > 680) continue;
      const [x, y] = g.posTiles(i);
      const d = Math.hypot(x - hx, y - hy);
      if (!best || d < best.d) best = { id: i, d, p, family: sim.cb.family[i] };
    }
    return best;
  });
  report.target = targetId;
  if (targetId) {
    // Left click on the enemy is the game's attack order (real mouse input).
    await page.mouse.click(targetId.p[0], targetId.p[1]);
    await page.waitForTimeout(80);
  }

  // Step the paused sim with tiny increments and capture the best combat moment.
  const seenClips = new Set();
  const framesByFamily = {};
  let combatShot = false;
  for (let n = 0; n < 260; n++) {
    await page.evaluate(() => window.__game.step(1));
    const state = await page.evaluate(() => {
      const g = window.__game;
      const sim = g.sim;
      const hero = g.animation(0);
      const units = [];
      for (let i = 0; i < sim.count; i++) {
        if (sim.team[i] === 0 || sim.cb.hp[i] <= 0) continue;
        const art = g.unitArt(i);
        if (art?.kind !== 'paket6-enemy') continue;
        const p = g.unitScreen(i);
        units.push({
          id: i, family: sim.cb.family[i], clip: art.resolvedClip, pose: g.animation(i).clip, frame: art.frame, rel: art.frameRel, facing: art.facing,
          x: p?.[0] ?? -999, y: p?.[1] ?? -999, onScreen: !!p && p[0] > 0 && p[1] > 0 && p[0] < 1280 && p[1] < 720,
          hp: sim.cb.hp[i],
        });
      }
      return { tick: sim.tick, hero, units, heroHp: sim.cb.hp[0] };
    });
    for (const u of state.units) {
      if (u.onScreen) {
        if (!report.clipsSeen[u.clip]) report.clipsSeen[u.clip] = [];
        if (report.clipsSeen[u.clip].length < 6 && !report.clipsSeen[u.clip].includes(`${u.family}:${u.pose}`)) {
          report.clipsSeen[u.clip].push(`${u.family}:${u.pose}`);
        }
        framesByFamily[u.family] = { clip: u.clip, frame: u.frame, facing: u.facing, pose: u.pose };
      }
      seenClips.add(u.clip);
    }
    const onScreenUnits = state.units.filter((u) => u.onScreen);
    const fighting = state.hero.clip === 'attack' && onScreenUnits.length > 0 &&
      onScreenUnits.some((u) => ['hurt', 'attack', 'die'].includes(u.clip));
    if (!combatShot && fighting && n >= 2) {
      await page.waitForTimeout(120);
      await shot(`paket6-b-${tag}-combat.png`);
      combatShot = true;
      report.combat = { tick: state.tick, hero: state.hero, units: onScreenUnits.map((u) => ({ id: u.id, family: u.family, clip: u.clip, pose: u.pose, frame: u.frame, hp: u.hp, facing: u.facing })) };
      report.afterCombatShot = await snap();
    }
    if (combatShot && (n > 90 || state.heroHp <= 0)) break;
    if (state.heroHp <= 0) { report.heroDiedAt = state.tick; break; }
  }
  report.seenClips = [...seenClips];
  report.framesByFamily = framesByFamily;
  report.combatShot = combatShot;
  report.final = await page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    const arts = [];
    for (let i = 0; i < sim.count; i++) {
      const art = g.unitArt(i);
      if (art?.kind === 'paket6-enemy') arts.push({ id: i, family: sim.cb.family[i], unit: art.unit, act: art.act, cell: art.cell, clip: art.resolvedClip, frame: art.frame, frameRel: art.frameRel, source: art.source });
    }
    return { tick: sim.tick, heroHp: sim.cb.hp[0], paket6Units: arts.length, sample: arts.slice(0, 8) };
  });
  report.errors = { pageErrors, consoleErrors };
  report.ok = combatShot && pageErrors.length === 0 && consoleErrors.length === 0 && report.final.paket6Units > 0;
} catch (err) {
  report.failure = String(err?.stack ?? err);
  report.errors = { pageErrors, consoleErrors };
  try { await page.screenshot({ path: join(outDir, `failure-${tag}.png`) }); } catch {}
  report.ok = false;
} finally {
  await browser.close();
}
writeFileSync(join(outDir, `live-${tag}.json`), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  ok: report.ok, act: report.act, mission: report.mission, paused: report.paused,
  beforeCount: report.before?.length, framesByFamily: report.framesByFamily, seenClips: report.seenClips,
  combatShot: report.combatShot, shots: report.shots, errors: report.errors, failure: report.failure,
}, null, 2));
process.exit(report.ok ? 0 : 1);
