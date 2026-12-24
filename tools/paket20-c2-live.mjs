#!/usr/bin/env node
/**
 * Paket 20 Claim 2 live proof: production preview of the Claim 1 build (hero + heroine
 * multi-frame body sheets). The 020-023 layers are BLOCKED on art registration and are NOT
 * wired into the engine (see docs/PAKET20-CLAIM2.md), so these shots must show the Claim 1
 * body alone — unchanged, no layer, 0 page/console errors — i.e. no regression from Claim 2.
 *
 * Run: node tools/paket20-c2-live.mjs --url=http://127.0.0.1:5319/thornvael/ --shots=docs/screenshots
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = arg('url', 'http://127.0.0.1:5319/thornvael/');
const shotsDir = arg('shots', 'docs/screenshots');
const reportFile = arg('report', 'C:/Users/SD/AppData/Local/Temp/opencode/p20-c2-live.json');
mkdirSync(shotsDir, { recursive: true });
const report = { startedAt: new Date().toISOString(), errors: { page: [], console: [] }, shots: [], actors: {} };
const wait = (page, ms) => page.waitForTimeout(ms);

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

function watch(page) {
  page.on('pageerror', (e) => report.errors.page.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') report.errors.console.push(m.text());
  });
}

async function dismiss(page) {
  for (let i = 0; i < 60; i++) {
    const dlg = await page.locator('#gothic-dialogue:not([hidden])').count().catch(() => 0);
    if (dlg) {
      await page.keyboard.press('Space');
      await wait(page, 160);
      continue;
    }
    const panel = await page.locator('#panel:visible').count().catch(() => 0);
    if (panel) {
      const b = page.locator('#panel:visible button:visible').first();
      if (await b.count().catch(() => 0)) await b.click({ timeout: 500 }).catch(() => {});
      await wait(page, 160);
      continue;
    }
    if (await page.evaluate(() => Boolean(window.__game?.sim?.hero)).catch(() => false)) break;
    await wait(page, 150);
  }
}

async function boot(page, sex) {
  await page.goto(`${base}?hero=warrior,${sex},medium&playtest=1&quality=high`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.__game && window.__game.unitArt && window.__game.unitArt(0)), null, { timeout: 120000 });
  await wait(page, 1400);
  await dismiss(page);
  if (!(await page.evaluate(() => window.__game.paused?.()))) {
    await page.keyboard.press('Pause');
    await wait(page, 250);
    if (!(await page.evaluate(() => window.__game.paused?.()))) {
      await page.mouse.click(640, 360);
      await page.keyboard.press('Pause');
      await wait(page, 250);
    }
  }
  await dismiss(page);
  const home = await page.evaluate(() => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    try {
      s.explored?.fill(1);
      s.visible?.fill(1);
    } catch {}
    for (let i = 0; i < s.count; i++) {
      if (i === h) continue;
      s.cb.ord[i] = 8;
      s.cb.tgt[i] = -1;
      try { s.stop(i); } catch {}
    }
    s.cb.hp[h] = s.cb.hpMax[h];
    const [hx, hy] = g.posTiles(h);
    return { hero: h, hx, hy };
  });
  let art = null;
  for (let k = 0; k < 120; k++) {
    art = await page.evaluate(() => window.__game.unitArt(0));
    if (art?.paket20?.active) break;
    await wait(page, 150);
  }
  await page.mouse.move(640, 360);
  for (let i = 0; i < 10; i++) {
    await page.mouse.wheel(0, -700);
    await wait(page, 90);
  }
  await wait(page, 300);
  return { home, art };
}

async function centerHero(page) {
  await page.evaluate(() => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    g.centerOn(s.x[h] / 256, s.y[h] / 256);
  });
}

const shot = async (page, name) => {
  await page.screenshot({ path: join(shotsDir, name) });
  report.shots.push(name);
};

const DIRS = [
  { name: 's', sim: 4, sector: 0, dx: 0, dy: 1 },
  { name: 'se', sim: 2, sector: 2, dx: 1, dy: 1 },
  { name: 'e', sim: 0, sector: 4, dx: 1, dy: 0 },
  { name: 'n', sim: 12, sector: 8, dx: 0, dy: -1 },
  { name: 'w', sim: 8, sector: 12, dx: -1, dy: 0 },
];

async function resetHero(page, home) {
  await page.evaluate((home) => {
    const g = window.__game;
    const s = g.sim;
    const h = home.hero;
    try { s.stop(h); } catch {}
    s.place(h, home.hx, home.hy);
    s.cb.hp[h] = s.cb.hpMax[h];
    s.cb.mana[h] = Math.max(s.cb.mana[h] ?? 0, 500);
    s.cb.cd[h] = 0;
    s.hero.running = undefined;
  }, home);
}

async function moveShot(page, home, sexTag, dir, running) {
  const prefix = running ? 'run' : 'walk';
  await resetHero(page, home);
  await page.evaluate(([home, dir, running]) => {
    const g = window.__game;
    const s = g.sim;
    s.hero.running = running ? true : undefined;
    g.queue({ type: 'move', ids: [home.hero], x: home.hx + dir.dx * 5, y: home.hy + dir.dy * 5, loose: true });
  }, [home, dir, running]);
  for (let k = 0; k < 50; k++) {
    await page.evaluate(() => window.__game.step(1));
    await wait(page, 38);
    const a = await page.evaluate(() => {
      const g = window.__game;
      const s = g.sim;
      const h = s.hero.id;
      s.cb.hp[h] = s.cb.hpMax[h];
      return g.unitArt(h);
    });
    const p = a?.paket20;
    if (p?.active && p.clip === prefix && p.sector === dir.sector && p.animFrame >= 2) {
      await centerHero(page);
      await wait(page, 70);
      const name = `paket20-c2-${sexTag}-${prefix}-${dir.name}.png`;
      await shot(page, name);
      return { ok: true, shot: name, clip: p.clip, sector: p.sector, frame: p.animFrame, keys: Object.keys(a) };
    }
  }
  return { ok: false };
}

async function attackShot(page, home, sexTag) {
  const enemy = await page.evaluate((home) => {
    const g = window.__game;
    const s = g.sim;
    const h = home.hero;
    let best = -1;
    let bd = Infinity;
    for (let i = 0; i < s.count; i++) {
      if (i === h || s.team[i] !== 1 || s.cb.hp[i] <= 0 || s.hidden[i]) continue;
      const d = Math.hypot(s.x[i] - s.x[h], s.y[i] - s.y[h]);
      if (d < bd) { bd = d; best = i; }
    }
    if (best < 0) return null;
    s.cb.ord[best] = 8;
    s.cb.tgt[best] = -1;
    try { s.stop(best); } catch {}
    s.place(best, Math.round(home.hx) + 1, Math.round(home.hy));
    s.cb.hp[best] = Math.max(s.cb.hp[best], s.cb.hpMax[best] ?? 0, 5000);
    s.cb.hpMax[best] = Math.max(s.cb.hpMax[best] ?? 0, s.cb.hp[best]);
    s.cb.cd[best] = 0;
    return best;
  }, home);
  if (enemy === null) return { ok: false, why: 'no enemy' };
  await resetHero(page, home);
  await page.evaluate((eid) => window.__game.queue({ type: 'order', order: 'attack', ids: [0], target: eid }), enemy);
  for (let k = 0; k < 40; k++) {
    await page.evaluate((eid) => {
      const g = window.__game;
      const s = g.sim;
      s.cb.hp[0] = s.cb.hpMax[0];
      s.cb.hp[eid] = Math.max(s.cb.hp[eid], 5000);
      g.step(1);
    }, enemy);
    await wait(page, 38);
    const p = await page.evaluate(() => window.__game.unitArt(0)?.paket20);
    if (p?.clip === 'attack' && p.animFrame >= 2) {
      await centerHero(page);
      await wait(page, 70);
      const name = `paket20-c2-${sexTag}-attack.png`;
      await shot(page, name);
      return { ok: true, shot: name, clip: p.clip, frame: p.animFrame };
    }
  }
  return { ok: false };
}

try {
  for (const [sex, sexTag] of [['m', 'hero'], ['f', 'heroine']]) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
    const page = await ctx.newPage();
    watch(page);
    const res = { dirs: {} };
    try {
      const { home, art } = await boot(page, sex);
      res.loaded = art?.paket20 ?? null;
      if (!art?.paket20?.active) throw new Error(`paket20 body not active: ${JSON.stringify(art?.paket20)}`);
      // Evidence: the Claim 1 body runtime exposes no layer fields at all (layers are not wired).
      res.unitArtKeys = Object.keys(art);
      for (const dir of DIRS) res.dirs[`walk-${dir.name}`] = await moveShot(page, home, sexTag, dir, false);
      res.dirs['run-e'] = await moveShot(page, home, sexTag, DIRS[2], true);
      res.attack = await attackShot(page, home, sexTag);
    } catch (e) {
      res.error = String(e?.stack ?? e);
    }
    report.actors[sexTag] = res;
    await ctx.close();
  }
} catch (e) {
  report.error = String(e?.stack ?? e);
}
await browser.close();
report.endedAt = new Date().toISOString();
writeFileSync(reportFile, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ errors: report.errors, shots: report.shots, actors: report.actors }, null, 1));
