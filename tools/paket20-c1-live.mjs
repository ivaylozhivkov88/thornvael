#!/usr/bin/env node
/**
 * Paket 20 Claim 1 live proof: hero (male) and heroine (female) play the new multi-frame
 * 16-direction sheets (walk/run/attack/cast/hurt/die/idle) in the real game build.
 *
 * Drives the paused production preview through the existing debug bridge (window.__game):
 * move orders for walk/run in S/SE/E/NE/N/W, an adjacent still enemy for attack / hurt,
 * __playtest.castSpell for cast, hp drop for die, idle when standing. Records short
 * walk+run clips (video -> WebM + GIF).
 *
 * Run: node tools/paket20-c1-live.mjs --url=http://127.0.0.1:5318/thornvael/ --shots=docs/screenshots
 */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = arg('url', 'http://127.0.0.1:5318/thornvael/');
const shotsDir = arg('shots', 'docs/screenshots');
const reportFile = arg('report', 'C:/Users/SD/AppData/Local/Temp/opencode/p20-c1-live.json');
mkdirSync(shotsDir, { recursive: true });

const report = { startedAt: new Date().toISOString(), errors: { page: [], console: [] }, shots: [], actors: {}, videos: {}, extra: {} };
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
  // Freeze every non-hero unit, reveal the map, remember a safe home tile.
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
    return { hero: h, hx, hy, tick: s.tick, female: s.hero.female };
  });
  // Wait until the paket 20 sheets for this sex are decoded and active on the hero sprite.
  let art = null;
  for (let k = 0; k < 120; k++) {
    art = await page.evaluate(() => window.__game.unitArt(0));
    if (art?.paket20?.active) break;
    await wait(page, 150);
  }
  // Zoom in on the hero (camera follows the hero position, zoom via wheel).
  await page.mouse.move(640, 360);
  for (let i = 0; i < 10; i++) {
    await page.mouse.wheel(0, -700);
    await wait(page, 90);
  }
  await wait(page, 300);
  const zoom = await page.evaluate(() => window.__game.zoom());
  return { home, art, zoom };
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
  { name: 'ne', sim: 14, sector: 6, dx: 1, dy: -1 },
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

/** One walk/run screenshot while the hero is really walking with a move order. */
async function moveShot(page, home, sexTag, dir, running) {
  const prefix = running ? 'run' : 'walk';
  await resetHero(page, home);
  const got = await page.evaluate(
    ([home, dir, running]) => {
      const g = window.__game;
      const s = g.sim;
      const h = home.hero;
      s.hero.running = running ? true : undefined;
      g.queue({ type: 'move', ids: [h], x: home.hx + dir.dx * 5, y: home.hy + dir.dy * 5, loose: true });
      return true;
    },
    [home, dir, running],
  );
  void got;
  let hit = null;
  let last = null;
  for (let k = 0; k < 50; k++) {
    await page.evaluate(() => window.__game.step(1));
    await wait(page, 38);
    const a = await page.evaluate(() => {
      const g = window.__game;
      const s = g.sim;
      const h = s.hero.id;
      s.cb.hp[h] = s.cb.hpMax[h];
      return { art: g.unitArt(h), pose: { ...g.animation(h) }, moving: !!s.moving[h], running: s.hero.running === true, dir: s.dir?.[h] };
    });
    last = a;
    const p = a.art?.paket20;
    const wantClip = running ? 'run' : 'walk';
    if (p?.active && p.clip === wantClip && p.sector === dir.sector && p.animFrame >= 2) {
      hit = a;
      break;
    }
  }
  if (!hit) return { ok: false, last };
  await centerHero(page);
  await wait(page, 70);
  const name = `paket20-c1-${sexTag}-${prefix}-${dir.name}.png`;
  await shot(page, name);
  return { ok: true, shot: name, art: hit.art.paket20, pose: hit.pose, moving: hit.moving, running: hit.running };
}

/** Attack / hurt / die / idle screenshots on the paused arena. */
async function actionShots(page, home, sexTag, actor) {
  const out = {};

  // Idle: stand still, step a few ticks so the idle loop advances.
  await resetHero(page, home);
  for (let k = 0; k < 6; k++) {
    await page.evaluate(() => window.__game.step(1));
    await wait(page, 38);
  }
  await centerHero(page);
  await wait(page, 70);
  out.idle = await page.evaluate(() => {
    const g = window.__game;
    return { art: g.unitArt(0).paket20, pose: { ...g.animation(0) } };
  });
  await shot(page, `paket20-c1-${sexTag}-idle.png`);

  // Find the nearest living enemy and park it next to the hero (still).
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
    return { id: best };
  }, home);
  out.enemy = enemy;

  if (enemy) {
    // Attack: hero attacks the adjacent enemy; capture the impact frame (animFrame 2).
    await resetHero(page, home);
    await page.evaluate((eid) => {
      const g = window.__game;
      g.queue({ type: 'order', order: 'attack', ids: [0], target: eid });
    }, enemy.id);
    let atk = null;
    let lastAtk = null;
    for (let k = 0; k < 40; k++) {
      await page.evaluate((eid) => {
        const g = window.__game;
        const s = g.sim;
        s.cb.hp[0] = s.cb.hpMax[0];
        s.cb.hp[eid] = Math.max(s.cb.hp[eid], 5000);
        g.step(1);
      }, enemy.id);
      await wait(page, 38);
      const a = await page.evaluate(() => ({ art: window.__game.unitArt(0).paket20, pose: { ...window.__game.animation(0) } }));
      lastAtk = a;
      if (a.art?.clip === 'attack' && a.art.animFrame >= 2) { atk = a; break; }
    }
    out.attack = atk ?? lastAtk;
    if (atk) {
      await centerHero(page);
      await wait(page, 70);
      await shot(page, `paket20-c1-${sexTag}-attack.png`);
    }

    // Hurt: a small hp dip observed by the animation tracker plays the flinch clip (same
    // path as a real hit: CombatAnimation.observe compares hp against the last tick).
    await resetHero(page, home);
    let hurt = null;
    let lastHurt = null;
    for (let k = 0; k < 12; k++) {
      await page.evaluate((k) => {
        const g = window.__game;
        const s = g.sim;
        const h = s.hero.id;
        s.cb.hp[h] = Math.max(1, (s.cb.hpMax[h] ?? 100) - 10 - k);
        g.step(1);
      }, k);
      await wait(page, 38);
      const a = await page.evaluate(() => ({ art: window.__game.unitArt(0).paket20, pose: { ...window.__game.animation(0) } }));
      lastHurt = a;
      if (a.art?.clip === 'hurt') {
        hurt = a;
        break;
      }
    }
    if (hurt) {
      // Age the flinch to the stagger frame (tick 2, animFrame 1).
      for (let k = 0; k < 2; k++) {
        await page.evaluate(() => window.__game.step(1));
        await wait(page, 38);
      }
      hurt = await page.evaluate(() => ({ art: window.__game.unitArt(0).paket20, pose: { ...window.__game.animation(0) } }));
    }
    out.hurt = hurt ?? lastHurt;
    if (hurt) {
      await centerHero(page);
      await wait(page, 70);
      await shot(page, `paket20-c1-${sexTag}-hurt.png`);
    }
  }

  // Cast: try the hero's known spells through the playtest bridge until a cast pose shows.
  await resetHero(page, home);
  const cast = await page.evaluate(async () => {
    const g = window.__game;
    const pt = window.__playtest;
    if (!pt?.castSpell) return { ok: false, why: 'no playtest bridge' };
    const s = g.sim;
    s.cb.mana[0] = Math.max(s.cb.mana[0] ?? 0, 999);
    const tried = [];
    for (const key of Object.keys(g.spells ?? {})) {
      const sid = Number(key);
      if (!Number.isInteger(sid)) continue;
      const res = pt.castSpell(sid);
      if (!res?.ok) continue;
      tried.push(sid);
      for (let k = 0; k < 8; k++) {
        g.step(1);
        const p = g.animation(0);
        if (p.clip === 'cast') return { ok: true, sid, name: res.name, pose: { ...p } };
      }
    }
    return { ok: false, tried };
  });
  out.cast = cast;
  if (cast.ok) {
    for (let i = 0; i < 4; i++) {
      await page.evaluate(() => window.__game.step(1));
      await wait(page, 40);
    }
    out.cast.art = await page.evaluate(() => ({ art: window.__game.unitArt(0).paket20, pose: { ...window.__game.animation(0) } }));
    await centerHero(page);
    await wait(page, 70);
    await shot(page, `paket20-c1-${sexTag}-cast.png`);
  }

  // Die: drop the hero to 0 hp and step to the final death frame (animFrame 3).
  await resetHero(page, home);
  await page.evaluate(() => {
    const s = window.__game.sim;
    s.cb.hp[0] = 0;
  });
  let die = null;
  let lastDie = null;
  for (let k = 0; k < 20; k++) {
    await page.evaluate(() => window.__game.step(1));
    await wait(page, 38);
    const a = await page.evaluate(() => ({ art: window.__game.unitArt(0).paket20, pose: { ...window.__game.animation(0) } }));
    lastDie = a;
    if (a.art?.clip === 'die') {
      die = a;
      if (a.art.animFrame >= 3) break;
    }
  }
  out.die = die ?? lastDie;
  if (die) {
    await centerHero(page);
    await wait(page, 70);
    await shot(page, `paket20-c1-${sexTag}-die.png`);
  }
  return out;
}

async function runActor(sex, sexTag) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  watch(page);
  const res = { sex, dirs: {} };
  try {
    const { home, art, zoom } = await boot(page, sex);
    res.home = home;
    res.loaded = art?.paket20 ?? null;
    res.zoom = zoom;
    if (!art?.paket20?.active) throw new Error(`paket20 sheets not active: ${JSON.stringify(art?.paket20)}`);
    for (const dir of DIRS) res.dirs[`walk-${dir.name}`] = await moveShot(page, home, sexTag, dir, false);
    for (const dir of DIRS) res.dirs[`run-${dir.name}`] = await moveShot(page, home, sexTag, dir, true);
    res.actions = await actionShots(page, home, sexTag, res);
  } catch (e) {
    res.error = String(e?.stack ?? e);
  }
  report.actors[sexTag] = res;
  await ctx.close();
  return res;
}

async function recordClip(sex, sexTag) {
  const dir = mkdtempSync(join(tmpdir(), `p20c1-video-${sexTag}-`));
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir, size: { width: 1280, height: 720 } }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  watch(page);
  const out = { ok: false };
  try {
    const { home, art, zoom } = await boot(page, sex);
    if (!art?.paket20?.active) throw new Error('paket20 not active');
    await centerHero(page);
    for (const running of [false, true]) {
      await resetHero(page, home);
      await page.evaluate(([home, running]) => {
        const g = window.__game;
        const s = g.sim;
        s.hero.running = running ? true : undefined;
        // South-east is open ground away from the mercenaries parked at the start ring and
        // far from the map edges (same direction as the walk-se / run-se screenshots).
        g.queue({ type: 'move', ids: [0], x: home.hx + 6, y: home.hy + 6, loose: true });
      }, [home, running]);
      // Several walk / run cycles (walk 16 ticks, run 8 ticks) rendered at ~25 fps of real time.
      const ticks = running ? 44 : 72;
      for (let k = 0; k < ticks; k++) {
        await page.evaluate(() => {
          const g = window.__game;
          const s = g.sim;
          s.cb.hp[0] = s.cb.hpMax[0];
          g.step(1);
          g.centerOn(s.x[0] / 256, s.y[0] / 256);
        });
        await wait(page, 38);
      }
    }
    await wait(page, 200);
    out.rawPath = await page.video()?.path();
    out.zoom = zoom;
  } catch (e) {
    out.error = String(e?.stack ?? e);
  }
  await ctx.close();
  if (out.rawPath) {
    const webm = join(shotsDir, `paket20-c1-${sexTag}-walk-run.webm`);
    const gif = join(shotsDir, `paket20-c1-${sexTag}-walk-run.gif`);
    const dur = 6.3;
    try {
      // Hero is centred at 640,360: crop the middle band, keep the figure large.
      execFileSync('ffmpeg', [
        '-y', '-sseof', `-${dur + 0.2}`, '-i', out.rawPath, '-t', String(dur),
        '-vf', 'crop=560:440:360:130,scale=480:377:flags=lanczos,fps=24',
        '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40', '-deadline', 'good', '-cpu-used', '4', '-an', webm,
      ], { stdio: 'pipe' });
      execFileSync('ffmpeg', [
        '-y', '-i', webm,
        '-vf', 'fps=16,scale=360:-1:flags=lanczos,split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4',
        '-loop', '0', gif,
      ], { stdio: 'pipe' });
      out.webm = { path: webm, bytes: statSync(webm).size };
      out.gif = { path: gif, bytes: statSync(gif).size };
      out.ok = true;
    } catch (e) {
      out.convertError = String(e?.message ?? e);
    }
  }
  rmSync(dir, { recursive: true, force: true });
  report.videos[sexTag] = out;
  return out;
}

try {
  const videosOnly = process.argv.includes('--videos-only');
  if (!videosOnly) {
    await runActor('m', 'hero');
    await runActor('f', 'heroine');
  }
  await recordClip('m', 'hero');
  await recordClip('f', 'heroine');
} catch (e) {
  report.error = String(e?.stack ?? e);
}

await browser.close();
report.endedAt = new Date().toISOString();
writeFileSync(reportFile, JSON.stringify(report, null, 2));
const brief = Object.fromEntries(Object.entries(report.actors).map(([k, v]) => [k, {
  error: v.error,
  loaded: v.loaded,
  zoom: v.zoom,
  dirs: Object.fromEntries(Object.entries(v.dirs ?? {}).map(([dk, dv]) => [dk, dv.ok ? `${dv.art?.clip} sec${dv.art?.sector} f${dv.art?.animFrame}` : `FAIL ${JSON.stringify(dv.last?.art?.paket20)}`])),
  actions: v.actions && {
    idle: v.actions.idle?.art?.clip,
    attack: v.actions.attack?.art?.clip,
    hurt: v.actions.hurt?.art?.clip,
    cast: v.actions.cast?.ok ? `${v.actions.cast.art?.art?.clip} sid${v.actions.cast.sid}` : v.actions.cast,
    die: v.actions.die?.art?.clip,
    enemy: v.actions.enemy,
  },
}]));
console.log(JSON.stringify({ errors: report.errors, shots: report.shots, actors: brief, videos: report.videos }, null, 1));
