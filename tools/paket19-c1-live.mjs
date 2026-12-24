/**
 * Paket 19 Claim 1 live proof: Matriarch Voss with the new multi-frame 16-dir sheets in the
 * real game (production build, preview server).
 *
 * Finds the live matriarch-voss boss (act2-world unit: family maggot-swarm + boss mod),
 * teleports the hero beside her while the game is paused and advances single paused ticks
 * (window.__game.step) so she turns/moves toward the hero. Captures S, E, N, W walk frames,
 * an attack frame and a death frame.
 *
 * Run: node tools/paket19-c1-live.mjs --url=http://127.0.0.1:5313/thornvael/ --shots=docs/screenshots
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = arg('url', 'http://127.0.0.1:5313/thornvael/');
const shotsDir = arg('shots', 'docs/screenshots');
const reportFile = arg('report', 'C:/Users/SD/AppData/Local/Temp/opencode/p19-live.json');
mkdirSync(shotsDir, { recursive: true });

const report = { startedAt: new Date().toISOString(), errors: { page: [], console: [] }, shots: [], voss: null, dirs: {}, extra: {} };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
const page = await ctx.newPage();
page.on('pageerror', (e) => report.errors.page.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') report.errors.console.push(m.text());
});

const shot = async (name) => {
  await page.screenshot({ path: join(shotsDir, name) });
  report.shots.push(name);
};

const dismiss = async () => {
  for (let i = 0; i < 60; i++) {
    const dlg = await page.locator('#gothic-dialogue:not([hidden])').count().catch(() => 0);
    if (dlg) {
      await page.keyboard.press('Space');
      await page.waitForTimeout(160);
      continue;
    }
    const panel = await page.locator('#panel:visible').count().catch(() => 0);
    if (panel) {
      const b = page.locator('#panel:visible button:visible').first();
      if (await b.count().catch(() => 0)) await b.click({ timeout: 500 }).catch(() => {});
      await page.waitForTimeout(160);
      continue;
    }
    if (await page.evaluate(() => Boolean(window.__game?.sim?.hero)).catch(() => false)) break;
    await page.waitForTimeout(150);
  }
};

try {
  await page.goto(`${base}?mission=act2-world&hero=warrior,m,medium&playtest=1&quality=high`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 120000 });
  await page.waitForTimeout(1600);
  await dismiss();
  // Pause explicitly (diagnostic stepping requires pause).
  if (!(await page.evaluate(() => window.__game.paused?.()))) {
    await page.keyboard.press('Pause');
    await page.waitForTimeout(250);
    if (!(await page.evaluate(() => window.__game.paused?.()))) {
      await page.mouse.click(640, 360);
      await page.keyboard.press('Pause');
      await page.waitForTimeout(250);
    }
  }
  await dismiss();
  report.paused = await page.evaluate(() => window.__game.paused?.());

  // Locate Voss: family maggot-swarm with the boss mod (paket12-010 / matriarch-voss).
  const boss = await page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    let id = -1;
    for (let i = 0; i < sim.count; i++) {
      if (sim.cb.family[i] === 'maggot-swarm' && (sim.cb.bossMods[i] ?? []).includes('boss')) {
        id = i;
        break;
      }
    }
    if (id < 0) return { id: -1 };
    const [bx, by] = g.posTiles(id);
    return { id, bx, by, hp: sim.cb.hp[id], hpMax: sim.cb.hpMax[id], mods: sim.cb.bossMods[id] };
  });
  report.voss = boss;
  if (boss.id < 0) throw new Error('matriarch-voss boss unit not found');

  // Teleport hero near, reveal fog, pump hp, load the atlas (advance paused ticks).
  await page.evaluate((id) => {
    const g = window.__game;
    const sim = g.sim;
    const [bx, by] = g.posTiles(id);
    try {
      sim.explored?.fill(1);
      sim.visible?.fill(1);
    } catch {}
    sim.place(0, Math.round(bx), Math.round(by) + 4);
    sim.cb.hpMax[0] = Math.max(sim.cb.hpMax[0], 9000);
    sim.cb.hp[0] = sim.cb.hpMax[0];
    sim.cb.hpMax[id] = Math.max(sim.cb.hpMax[id], 15000);
    sim.cb.hp[id] = sim.cb.hpMax[id];
    g.centerOn(bx, by);
  }, boss.id);

  let art = null;
  for (let k = 0; k < 80; k++) {
    await page.evaluate(() => window.__game.step(1));
    art = await page.evaluate((id) => window.__game.unitArt(id), boss.id);
    if (art?.kind === 'paket12-actor' && art.unit === 'paket12-010') break;
    await page.waitForTimeout(80);
  }
  report.voss.art = art;
  report.voss.loaded = await page.evaluate(() => window.__game.paket12Loaded());
  if (!art || art.unit !== 'paket12-010' || art.frameCount < 2) throw new Error(`Voss atlas not loaded: ${JSON.stringify(art)}`);

  // Zoom in so Voss is large on screen, and keep the camera centred on her body (feet ~y=585).
  await page.mouse.move(640, 360);
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, -700);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(400);
  report.zoom = await page.evaluate(() => window.__game.zoom());

  /** Centre the camera so Voss's feet sit at screen y=585 (whole figure + HUD-free area). */
  const frameBoss = async (id) =>
    page.evaluate((id) => {
      const g = window.__game;
      const [bx, by] = g.posTiles(id);
      g.centerOn(bx, by);
      const [, sy] = g.tile(bx, by);
      const [, sy1] = g.tile(bx, by + 1);
      const tilePx = sy1 - sy;
      if (tilePx > 0) g.centerOn(bx, by - (585 - sy) / tilePx);
    }, id);

  const walkable = async (dx, dy) =>
    page.evaluate(
      ([dx, dy, id]) => {
        const g = window.__game;
        const sim = g.sim;
        const map = sim.map;
        const [bx, by] = g.posTiles(id);
        const tx = Math.round(bx) + dx;
        const ty = Math.round(by) + dy;
        if (tx < 1 || ty < 1 || tx >= map.w - 1 || ty >= map.h - 1) return null;
        if (map.blocked && map.blocked[ty * map.w + tx]) return null;
        const terr = map.terrain ? map.terrain[ty * map.w + tx] : 0;
        if ([1, 2, 7, 8].includes(terr)) return null;
        return [tx, ty];
      },
      [dx, dy, boss.id],
    );

  // Walk direction screenshots: hero stands on the side of Voss, we advance paused ticks until
  // Voss faces that side while walking, then freeze and shoot.
  const axisOffsets = (ax, ay) => {
    const out = [];
    for (const d of [9, 8, 7, 6, 5, 10]) out.push([ax * d, ay * d]);
    for (const d of [8, 7, 6]) for (const s of [1, -1]) out.push([ax * d + ay * s, ay * d + ax * s]);
    return out;
  };
  const dirs = [
    { name: 's', label: 'S', sector: 0, offsets: axisOffsets(0, 1) },
    { name: 'e', label: 'E', sector: 4, offsets: axisOffsets(1, 0) },
    { name: 'n', label: 'N', sector: 8, offsets: axisOffsets(0, -1) },
    { name: 'w', label: 'W', sector: 12, offsets: axisOffsets(-1, 0) },
  ];
  for (const d of dirs) {
    let placed = null;
    for (const [dx, dy] of d.offsets) {
      const spot = await walkable(dx, dy);
      if (spot) {
        placed = spot;
        break;
      }
    }
    if (!placed) {
      report.dirs[d.label] = { ok: false, why: 'no walkable spot' };
      continue;
    }
    // Make sure Voss is alive and far enough to walk (not attack) toward the hero.
    await page.evaluate(([spot, id]) => {
      const g = window.__game;
      const sim = g.sim;
      if (sim.cb.hp[id] <= 0) sim.cb.hp[id] = sim.cb.hpMax[id];
      sim.place(0, spot[0], spot[1]);
      sim.cb.hp[0] = sim.cb.hpMax[0];
    }, [placed, boss.id]);
    let got = null;
    let last = null;
    const trace = [];
    for (let k = 0; k < 60; k++) {
      await page.evaluate(() => window.__game.step(1));
      await page.waitForTimeout(55);
      const a = await page.evaluate((id) => {
        const g = window.__game;
        const sim = g.sim;
        sim.cb.hp[0] = sim.cb.hpMax[0];
        if (sim.cb.hp[id] <= 0) sim.cb.hp[id] = sim.cb.hpMax[id];
        const art = g.unitArt(id);
        const pose = g.animation?.(id);
        const [bx, by] = g.posTiles(id);
        return { art, pose, pos: [bx, by], dir: sim.dir?.[id], moving: !!sim.moving[id], target: sim.cb.tgt?.[id] };
      }, boss.id);
      trace.push(`${k}:d${a.dir} mv${a.moving ? 1 : 0} sec${a.art?.sector} ${a.art?.resolvedClip}#${a.art?.animFrame} pose:${a.pose?.clip}(${a.pose?.age}) pos ${a.pos.map((v) => v.toFixed(1)).join(',')}`);
      last = a;
      // The sprite sector must face the hero side and the clip must be walk (not attack).
      const clipOk = a.art?.resolvedClip === 'walk' && a.art?.animFrame > 0;
      if (a.art?.sector === d.sector && clipOk && a.art?.visible) {
        got = a;
        break;
      }
    }
    report.dirs[d.label] = { ok: Boolean(got), placed, trace, got: got ?? last };
    if (got) {
      await frameBoss(boss.id);
      await page.waitForTimeout(180);
      await shot(`paket19-c1-voss-ingame-${d.name}.png`);
    }
  }

  // Attack frame: hero right next to Voss, step until the attack impact frame plays.
  let spotA = null;
  for (const [dx, dy] of [[0, 2], [1, 2], [-1, 2], [0, 3], [1, 3], [-1, 3], [2, 1], [-2, 1], [2, 0], [-2, 0], [2, -1], [-2, -1]]) {
    spotA = await walkable(dx, dy);
    if (spotA) break;
  }
  if (spotA) {
    await page.evaluate(([spot, id]) => {
      const g = window.__game;
      const sim = g.sim;
      sim.place(0, spot[0], spot[1]);
      sim.cb.hp[0] = sim.cb.hpMax[0];
      if (sim.cb.hp[id] <= 0) sim.cb.hp[id] = sim.cb.hpMax[id];
    }, [spotA, boss.id]);
    let atk = null;
    for (let k = 0; k < 80; k++) {
      await page.evaluate(() => window.__game.step(1));
      await page.waitForTimeout(55);
      const a = await page.evaluate((id) => {
        const g = window.__game;
        const sim = g.sim;
        sim.cb.hp[0] = sim.cb.hpMax[0];
        if (sim.cb.hp[id] <= 0) sim.cb.hp[id] = sim.cb.hpMax[id];
        const art = g.unitArt(id);
        const pose = g.animation?.(id);
        return { art, pose };
      }, boss.id);
      if (a.art?.resolvedClip === 'attack' && a.art?.animFrame === 1) {
        atk = a;
        break;
      }
      if (a.art?.resolvedClip === 'attack' && !atk) atk = a;
    }
    report.extra.attack = atk;
    if (atk) {
      await frameBoss(boss.id);
      await page.waitForTimeout(180);
      await shot('paket19-c1-voss-ingame-attack.png');
    }
  }

  // Death frame: drop Voss and step to the collapse (last frame) while paused.
  await page.evaluate((id) => {
    const sim = window.__game.sim;
    sim.cb.hp[id] = 0;
  }, boss.id);
  let death = null;
  for (let k = 0; k < 12; k++) {
    await page.evaluate(() => window.__game.step(1));
    await page.waitForTimeout(60);
    const a = await page.evaluate((id) => {
      const g = window.__game;
      const art = g.unitArt(id);
      return { art, pose: g.animation?.(id) };
    }, boss.id);
    death = a;
    if (a.art?.resolvedClip === 'death' && a.art?.animFrame === 3) break;
  }
  report.extra.death = death;
  await frameBoss(boss.id);
  await page.waitForTimeout(200);
  await shot('paket19-c1-voss-ingame-death.png');

  report.final = await page.evaluate((id) => {
    const g = window.__game;
    return { art: g.unitArt(id), loaded010: g.paket12Loaded().includes('paket12-010'), zoom: g.zoom() };
  }, boss.id);
} catch (e) {
  report.error = String(e);
}

await browser.close();
report.endedAt = new Date().toISOString();
writeFileSync(reportFile, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ error: report.error, errors: report.errors, shots: report.shots, zoom: report.zoom, dirs: Object.fromEntries(Object.entries(report.dirs).map(([k, v]) => [k, { ok: v.ok, sector: v.got?.art?.sector, frame: v.got?.art?.frame, clip: v.got?.art?.resolvedClip, pose: v.got?.pose?.clip }])), attack: report.extra.attack?.art?.frame, death: report.extra.death?.art?.frame }, null, 1));
