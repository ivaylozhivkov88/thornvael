/**
 * Paket 20 Claim 4 live proof: the 16 Act 1 enemy families (new 16-dir walk; 8 of them also
 * new 16-dir attack/death/hurt) and the 4 mercenaries (Bram Tolliver, Sella Marrow, Odo
 * Fenwick, Marta Quill, new 16-dir walk) in the real game (production build, preview server,
 * Playwright Chrome headless, 1280x720, quality=high).
 *
 * For each enemy the probe loads act1-world, finds a live unit of that family, parks the hero
 * nearby on Hold, advances paused ticks (window.__game.step) and captures a full-page PNG the
 * moment the sprite is playing the new paket20 walk clip. gnoll, imp and skeleton are not
 * placed in any shipped map, so for those three the probe re-skins one live briar-hound unit
 * in the browser only (sim.cb.family[i] = family) — the renderer, atlas loader and sprite are
 * the real ones. For the four mercenaries the probe unhides the dormant tavern merc units of
 * act1-world (2 = Bram, 3 = Odo, 20 = Sella, 21 = Marta), places them next to the hero and
 * orders a real move so the walk clip plays.
 *
 * Also records a 16-frame walk GIF + WebM for one enemy (briar-hound) and one merc (Bram).
 *
 * Run: node tools/paket20-c4-live.mjs [--port=5332] [--only=briar-hound,merc] [--parts=shots,gif]
 */
import { chromium } from 'playwright';
import { execFileSync, spawn } from 'node:child_process';
import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const port = arg('port', '5332');
const base = arg('url', `http://localhost:${port}/thornvael/`);
const shotsDir = arg('shots', 'docs/screenshots');
const reportFile = arg('report', 'C:/Users/SD/AppData/Local/Temp/opencode/p20-c4-live.json');
const onlyArg = arg('only', '');
const partsArg = arg('parts', 'shots,gif');
const only = onlyArg ? new Set(onlyArg.split(',').filter(Boolean)) : null;
const parts = new Set(partsArg.split(',').filter(Boolean));
mkdirSync(shotsDir, { recursive: true });

const SECTOR_NAMES = ['s', 'sse', 'se', 'ese', 'e', 'ene', 'ne', 'nne', 'n', 'nnw', 'nw', 'wnw', 'w', 'wsw', 'sw', 'ssw'];

const ENEMIES = [
  { key: 'briar-hound', family: 'briar-hound', pair: 'briar-hound/thorn-boar' },
  { key: 'gnoll', family: 'gnoll', pair: 'gnoll/imp', reskin: true },
  { key: 'imp', family: 'imp', pair: 'gnoll/imp', reskin: true },
  { key: 'skeleton', family: 'skeleton', pair: 'skeleton/zombie', reskin: true },
  { key: 'cinderling', family: 'cinderling', pair: 'cinderling/spore-matron' },
  { key: 'gloom-stag', family: 'gloom-stag', pair: 'claw-viper/gloom-stag' },
  { key: 'quill-fiend', family: 'quill-fiend', pair: 'fallen-shaman/quill-fiend' },
  { key: 'rootbound', family: 'rootbound', pair: 'pale-burrower/rootbound' },
  { key: 'mire-wisp', family: 'mire-wisp', pair: 'husk-knight/mire-wisp' },
].filter((e) => !only || only.has(e.key) || (only.has('enemies') && !e.key.startsWith('merc')));

const MERCS = [
  { key: 'bram-tolliver', unitId: 2, unit: 'paket12-021', name: 'Bram Tolliver' },
  { key: 'sella-marrow', unitId: 20, unit: 'paket12-022', name: 'Sella Marrow' },
  { key: 'odo-fenwick', unitId: 3, unit: 'paket12-023', name: 'Odo Fenwick' },
  { key: 'marta-quill', unitId: 21, unit: 'paket12-024', name: 'Marta Quill' },
].filter((m) => !only || only.has(m.key) || only.has('mercs') || only.has('merc'));

const GIF_W = 640;
const GIF_H = 480;
const GIF_FRAMES = 16;
const GIF_MAX_BYTES = Math.floor(2.9 * 1024 * 1024);
const GIF_VARIANTS = [
  'split[s0][s1];[s0]palettegen=max_colors=128:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
  'split[s0][s1];[s0]palettegen=max_colors=96:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle',
  'split[s0][s1];[s0]palettegen=max_colors=64:stats_mode=diff[p];[s1][p]paletteuse=dither=none:diff_mode=rectangle',
  'split[s0][s1];[s0]palettegen=max_colors=48:stats_mode=diff[p];[s1][p]paletteuse=dither=none:diff_mode=rectangle',
];

const report = { startedAt: new Date().toISOString(), errors: { page: [], console: [] }, enemies: {}, mercs: {} };

let server = null;
if (!process.argv.some((a) => a.startsWith('--url='))) {
  server = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', 'preview', '--port', port, '--strictPort'], {
    cwd: ROOT,
    stdio: 'ignore',
    shell: true,
  });
  let up = false;
  for (let i = 0; i < 80 && !up; i++) {
    try {
      const r = await fetch(base);
      up = r.ok;
    } catch {
      /* not up yet */
    }
    if (!up) await new Promise((r) => setTimeout(r, 400));
  }
  if (!up) throw new Error(`preview server did not start on ${base}`);
}

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

async function openPage(tag) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => report.errors.page.push(`${tag}: ${e}`));
  page.on('console', (m) => { if (m.type() === 'error') report.errors.console.push(`${tag}: ${m.text()}`); });
  await page.goto(`${base}?mission=act1-world&hero=warrior,m,medium&playtest=1&quality=high&time=midday`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 120000 });
  await page.waitForTimeout(1600);
  for (let i = 0; i < 25; i++) {
    const dlg = await page.locator('#gothic-dialogue:not([hidden])').count().catch(() => 0);
    if (dlg) { await page.keyboard.press('Space'); await page.waitForTimeout(130); continue; }
    const hasHero = await page.evaluate(() => Boolean(window.__game?.sim?.hero)).catch(() => false);
    if (hasHero) break;
    await page.keyboard.press('Space');
    await page.waitForTimeout(130);
  }
  if (!(await page.evaluate(() => window.__game.paused?.()))) {
    await page.keyboard.press('Pause');
    await page.waitForTimeout(250);
  }
  // Reveal the map, keep every unit alive, park the hero on Hold.
  await page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    try { sim.explored?.fill(1); sim.visible?.fill(1); } catch { /* optional */ }
    for (let i = 0; i < sim.count; i++) {
      if (sim.cb.hp[i] > 0) { sim.cb.hpMax[i] = Math.max(sim.cb.hpMax[i], 90000); sim.cb.hp[i] = sim.cb.hpMax[i]; }
    }
    g.queue({ type: 'order', order: 'hold', ids: [0] });
  });
  // Zoom to 3 through the real mouse wheel.
  for (let attempt = 0; attempt < 3 && (await page.evaluate(() => window.__game.zoom())) < 3; attempt++) {
    await page.mouse.move(640, 250);
    for (let i = 0; i < 4; i++) {
      const z = await page.evaluate(() => window.__game.zoom());
      if (z >= 3) break;
      await page.mouse.wheel(0, -240);
      await page.waitForTimeout(160);
    }
  }
  return { ctx, page };
}

async function closeOverlays(page) {
  for (let i = 0; i < 30; i++) {
    // Zone-event / NPC card: Escape is consumed by the panel dismisser and closes it.
    const panel = await page.locator('#panel:visible').count().catch(() => 0);
    if (panel) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(220);
      continue;
    }
    const dlg = await page.locator('#gothic-dialogue:not([hidden])').count().catch(() => 0);
    if (dlg) {
      await page.keyboard.press('Space');
      await page.waitForTimeout(220);
      continue;
    }
    break;
  }
}

async function ensurePaused(page) {
  if (!(await page.evaluate(() => window.__game.paused?.()))) {
    await page.keyboard.press('Pause');
    await page.waitForTimeout(220);
  }
}

/** Walkable tile near (bx,by) at distance ~dist in direction (dx,dy), scanning offsets. */
async function walkableNear(page, bx, by, dist) {
  return page.evaluate(([bx, by, dist]) => {
    const sim = window.__game.sim;
    const map = sim.map;
    const dirs = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [2, 1], [-2, 1], [2, -1], [-2, -1], [1, 2], [-1, 2], [1, -2], [-1, -2]];
    for (const [dx, dy] of dirs) {
      const tx = Math.round(bx) + dx * dist;
      const ty = Math.round(by) + dy * dist;
      if (tx < 2 || ty < 2 || tx >= map.w - 2 || ty >= map.h - 2) continue;
      if (map.blocked?.[ty * map.w + tx]) continue;
      return [tx, ty];
    }
    return null;
  }, [bx, by, dist]);
}

async function makeGif(framesDir, gifPath, webmPath) {
  let variant = 'none';
  let bytes = 0;
  for (let gi = 0; gi < GIF_VARIANTS.length; gi++) {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '12', '-i', join(framesDir, 'f-%02d.png'), '-vf', GIF_VARIANTS[gi], gifPath], { stdio: 'pipe' });
    variant = `v${gi}`;
    bytes = statSync(gifPath).size;
    if (bytes <= GIF_MAX_BYTES) break;
  }
  let webmBytes = 0;
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '12', '-i', join(framesDir, 'f-%02d.png'), '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40', '-pix_fmt', 'yuv420p', webmPath], { stdio: 'pipe' });
    webmBytes = statSync(webmPath).size;
  } catch {
    webmBytes = 0;
  }
  return { bytes, variant, webmBytes };
}

try {
  // ---------------- enemies ----------------
  if (ENEMIES.length > 0) {
    const { ctx, page } = await openPage('enemies');
    for (const e of ENEMIES) {
      const er = { pair: e.pair, reskinned: Boolean(e.reskin), shots: [], gif: null };
      report.enemies[e.key] = er;
      try {
        await ensurePaused(page);
        const found = await page.evaluate(([family, reskin]) => {
          const g = window.__game;
          const sim = g.sim;
          let id = -1;
          // Prefer a live, non-dormant unit; fall back to unhiding one of the family.
          for (let pass = 0; pass < 2 && id < 0; pass++) {
            for (let i = 0; i < sim.count; i++) {
              if (sim.team[i] !== 0 && sim.cb.family[i] === family && sim.cb.hp[i] > 0 && (pass === 1 || sim.hidden[i] === 0)) {
                id = i;
                break;
              }
            }
          }
          let reskinned = false;
          if (id < 0 && reskin) {
            for (let pass = 0; pass < 2 && id < 0; pass++) {
              for (let i = 0; i < sim.count; i++) {
                if (sim.team[i] !== 0 && sim.cb.family[i] === 'briar-hound' && sim.cb.hp[i] > 0 && (pass === 1 || sim.hidden[i] === 0)) {
                  sim.cb.family[i] = family;
                  id = i;
                  reskinned = true;
                  break;
                }
              }
            }
          }
          if (id < 0) return null;
          sim.hidden[id] = 0;
          if (reskinned && family === 'imp') sim.cb.kind[id] = 6; // Kind.Imp: label + imp pose set
          sim.cb.hpMax[id] = Math.max(sim.cb.hpMax[id], 90000);
          sim.cb.hp[id] = sim.cb.hpMax[id];
          // Quiet spot: walkable tile 12-22 tiles from the hero (outside the town) with no other
          // unit within 6 tiles, so the shot is isolated and the hero is out of frame.
          const map = sim.map;
          const [hx0, hy0] = g.posTiles(0);
          let spot = null;
          let bestScore = -1;
          for (let ty = 2; ty < map.h - 2; ty++) {
            for (let tx = 2; tx < map.w - 2; tx++) {
              const dh = Math.hypot(tx - hx0, ty - hy0);
              if (dh < 12 || dh > 22) continue;
              if (map.blocked?.[ty * map.w + tx]) continue;
              let minD = 99;
              for (let j = 0; j < sim.count; j++) {
                if (j === id || j === 0 || sim.cb.hp[j] <= 0 || sim.hidden[j]) continue;
                const [ux, uy] = g.posTiles(j);
                const d = Math.hypot(ux - tx, uy - ty);
                if (d < minD) minD = d;
              }
              if (minD < 6) continue;
              const score = Math.min(minD, 10) - Math.abs(dh - 15) * 0.15;
              if (score > bestScore) { bestScore = score; spot = [tx, ty]; }
            }
          }
          if (!spot) return null;
          sim.place(id, spot[0], spot[1]);
          // Walk destination ~4 tiles from the spot (clear tile).
          let dest = null;
          for (const [dx, dy] of [[0, 4], [4, 0], [-4, 0], [0, -4], [3, 3], [-3, 3], [3, -3], [-3, -3], [0, 3], [3, 0], [-3, 0], [0, -3]]) {
            const tx = spot[0] + dx;
            const ty = spot[1] + dy;
            if (tx < 2 || ty < 2 || tx >= map.w - 2 || ty >= map.h - 2) continue;
            if (map.blocked?.[ty * map.w + tx]) continue;
            dest = [tx, ty];
            break;
          }
          return { id, x: spot[0], y: spot[1], dest, reskinned };
        }, [e.family, Boolean(e.reskin)]);
        er.found = found;
        if (!found) throw new Error(`no unit for family ${e.family}`);
        const id = found.id;
        er.reskinned = found.reskinned;

        await page.evaluate(([id, spot, dest]) => {
          const g = window.__game;
          const sim = g.sim;
          window.__c4 = { spot, dest };
          sim.cb.hp[0] = sim.cb.hpMax[0];
          g.setCameraFollow(false);
          const [ex, ey] = g.posTiles(id);
          g.centerOn(ex, ey - 0.15);
        }, [id, [found.x, found.y], found.dest]);

        let art = null;
        let pose = null;
        let pick = null;
        for (let k = 0; k < 220 && !pick; k++) {
          await page.evaluate((id) => {
            const g = window.__game;
            const sim = g.sim;
            sim.cb.hp[0] = sim.cb.hpMax[0];
            sim.cb.hp[id] = sim.cb.hpMax[id];
            // Keep the enemy walking between the quiet spot and its destination: if the bot
            // has it standing/attacking, order a real move (works for melee and ranged alike).
            if (!sim.moving[id]) {
              const [ex, ey] = g.posTiles(id);
              const { spot, dest } = window.__c4;
              const target = Math.hypot(ex - dest[0], ey - dest[1]) < 1.5 ? spot : dest;
              g.queue({ type: 'move', ids: [id], x: target[0], y: target[1] });
            }
            g.step(1);
            try { sim.visible.fill(1); } catch { /* optional */ }
            const [ex2, ey2] = g.posTiles(id);
            g.centerOn(ex2, ey2 - 0.15);
          }, id);
          await page.waitForTimeout(45);
          const a = await page.evaluate((id) => {
            const g = window.__game;
            return { art: g.unitArt(id), pose: g.animation(id), screen: g.unitScreen(id), tick: g.sim.tick };
          }, id);
          art = a.art;
          pose = a.pose;
          if (art?.kind === 'paket12-actor' && art.unit === `paket20-enemy-${e.family}` && art.resolvedClip === 'walk' && art.animFrame > 0 && art.visible) {
            pick = a;
          }
        }
        er.art = art;
        er.pose = pose?.clip;
        if (!pick) throw new Error(`paket20 walk not seen: ${JSON.stringify(art)}`);
        await closeOverlays(page);
        await ensurePaused(page);
        await page.waitForTimeout(160);
        const name = `paket20-c4-enemy-${e.key}.png`;
        await page.screenshot({ path: join(shotsDir, name) });
        er.shots.push(name);
        er.pick = { sector: pick.art.sector, dir: SECTOR_NAMES[pick.art.sector], animFrame: pick.art.animFrame, frame: pick.art.frame, tick: pick.tick, screen: pick.screen };

        // Walk GIF + WebM for briar-hound (16 consecutive walk ticks).
        if (parts.has('gif') && e.key === 'briar-hound') {
          const framesDir = join(tmpdir(), 'p20-c4-gif-enemy');
          rmSync(framesDir, { recursive: true, force: true });
          mkdirSync(framesDir, { recursive: true });
          let n = 0;
          const seen = [];
          for (let k = 0; k < 400 && n < GIF_FRAMES; k++) {
            await page.evaluate((id) => {
              const g = window.__game;
              const sim = g.sim;
              sim.cb.hp[0] = sim.cb.hpMax[0];
              sim.cb.hp[id] = sim.cb.hpMax[id];
              if (!sim.moving[id]) {
                const [ex, ey] = g.posTiles(id);
                const { spot, dest } = window.__c4;
                const target = Math.hypot(ex - dest[0], ey - dest[1]) < 1.5 ? spot : dest;
                g.queue({ type: 'move', ids: [id], x: target[0], y: target[1] });
              }
              g.step(1);
              try { sim.visible.fill(1); } catch { /* optional */ }
              const [ex2, ey2] = g.posTiles(id);
              g.centerOn(ex2, ey2 - 0.15);
            }, id);
            await page.waitForTimeout(60);
            const a = await page.evaluate((id) => {
              const g = window.__game;
              return { art: g.unitArt(id), pose: g.animation(id), screen: g.unitScreen(id) };
            }, id);
            if (a.pose?.clip === 'walk' && a.art?.resolvedClip === 'walk' && a.art?.visible && a.screen) {
              const [sx, sy] = a.screen;
              const x0 = Math.max(0, Math.min(1280 - GIF_W, Math.round(sx) - GIF_W / 2));
              const y0 = Math.max(0, Math.min(720 - GIF_H, Math.round(sy) - GIF_H / 2 - 20));
              await page.screenshot({ path: join(framesDir, `f-${String(n).padStart(2, '0')}.png`), clip: { x: x0, y: y0, width: GIF_W, height: GIF_H } });
              seen.push(`${a.art.sector}#${a.art.animFrame}`);
              n++;
            } else {
              n = 0;
            }
          }
          for (let i = n; i < GIF_FRAMES + 4; i++) rmSync(join(framesDir, `f-${String(i).padStart(2, '0')}.png`), { force: true });
          const gifPath = join(shotsDir, 'paket20-c4-enemy-briar-hound-walk.gif');
          const webmPath = join(shotsDir, 'paket20-c4-enemy-briar-hound-walk.webm');
          try {
            if (n < 12) throw new Error(`only ${n} consecutive walk frames`);
            const enc = await makeGif(framesDir, gifPath, webmPath);
            er.gif = { file: 'docs/screenshots/paket20-c4-enemy-briar-hound-walk.gif', webm: 'docs/screenshots/paket20-c4-enemy-briar-hound-walk.webm', frames: n, size: [GIF_W, GIF_H], ...enc, seen };
          } catch (err) {
            er.gif = { error: String(err), frames: n, seen };
          }
          rmSync(framesDir, { recursive: true, force: true });
        }
      } catch (err) {
        er.error = String(err);
      }
      console.log('enemy', e.key, JSON.stringify({ error: er.error, reskinned: er.reskinned, art: er.art && { unit: er.art.unit, clip: er.art.resolvedClip, animFrame: er.art.animFrame, sector: er.art.sector, legacy: er.art.legacy }, pick: er.pick, gif: er.gif && (er.gif.error ?? { frames: er.gif.frames, bytes: er.gif.bytes }) }));
    }
    await ctx.close();
  }

  // ---------------- mercenaries ----------------
  if (MERCS.length > 0) {
    const { ctx, page } = await openPage('mercs');
    for (const m of MERCS) {
      const mr = { unit: m.unit, name: m.name, shots: [], gif: null };
      report.mercs[m.key] = mr;
      try {
        await ensurePaused(page);
        // Unhide the dormant tavern merc and place it next to the hero.
        const setup = await page.evaluate(([id]) => {
          const g = window.__game;
          const sim = g.sim;
          const [hx, hy] = g.posTiles(0);
          const map = sim.map;
          const dirs = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2], [2, 0], [-2, 0], [0, -2]];
          let spot = null;
          for (const [dx, dy] of dirs) {
            const tx = Math.round(hx) + dx;
            const ty = Math.round(hy) + dy;
            if (tx < 2 || ty < 2 || tx >= map.w - 2 || ty >= map.h - 2) continue;
            if (map.blocked?.[ty * map.w + tx]) continue;
            spot = [tx, ty];
            break;
          }
          if (!spot) return null;
          sim.hidden[id] = 0;
          sim.cb.hpMax[id] = Math.max(sim.cb.hpMax[id], 90000);
          sim.cb.hp[id] = sim.cb.hpMax[id];
          sim.place(id, spot[0], spot[1]);
          return { spot, kind: sim.cb.kind[id] };
        }, [m.unitId]);
        mr.setup = setup;
        if (!setup) throw new Error('no walkable tile near hero');
        let art = null;
        for (let k = 0; k < 120; k++) {
          await page.evaluate(() => window.__game.step(1));
          await page.waitForTimeout(50);
          art = await page.evaluate((id) => window.__game.unitArt(id), m.unitId);
          if (art?.kind === 'paket12-actor' && art.unit === m.unit) break;
        }
        mr.art = art;
        if (!art || art.unit !== m.unit) throw new Error(`merc atlas not active: ${JSON.stringify(art)}`);

        // Order a real move ~5 tiles away so the walk clip plays; keep the camera on the merc.
        const dest = await walkableNear(page, setup.spot[0], setup.spot[1], 5);
        if (!dest) throw new Error('no move destination');
        await page.evaluate(([id, dest]) => {
          const g = window.__game;
          g.queue({ type: 'move', ids: [id], x: dest[0], y: dest[1] });
        }, [m.unitId, dest]);
        let pick = null;
        for (let k = 0; k < 120 && !pick; k++) {
          await page.evaluate((id) => {
            const g = window.__game;
            g.step(1);
            const [mx, my] = g.posTiles(id);
            g.centerOn(mx, my - 0.15);
          }, m.unitId);
          await page.waitForTimeout(45);
          const a = await page.evaluate((id) => {
            const g = window.__game;
            return { art: g.unitArt(id), pose: g.animation(id), screen: g.unitScreen(id), tick: g.sim.tick };
          }, m.unitId);
          art = a.art;
          if (art?.kind === 'paket12-actor' && art.unit === m.unit && art.resolvedClip === 'walk' && art.animFrame > 0 && art.visible) pick = a;
        }
        mr.art = art;
        if (!pick) throw new Error(`merc walk not seen: ${JSON.stringify(art)}`);
        await closeOverlays(page);
        await ensurePaused(page);
        await page.waitForTimeout(160);
        const name = `paket20-c4-merc-${m.key}.png`;
        await page.screenshot({ path: join(shotsDir, name) });
        mr.shots.push(name);
        mr.pick = { sector: pick.art.sector, dir: SECTOR_NAMES[pick.art.sector], animFrame: pick.art.animFrame, frame: pick.art.frame, tick: pick.tick, screen: pick.screen };

        // Walk GIF + WebM for Bram (16 consecutive walk ticks).
        if (parts.has('gif') && m.key === 'bram-tolliver') {
          const framesDir = join(tmpdir(), 'p20-c4-gif-merc');
          rmSync(framesDir, { recursive: true, force: true });
          mkdirSync(framesDir, { recursive: true });
          let n = 0;
          const seen = [];
          let dir = 1;
          for (let k = 0; k < 400 && n < GIF_FRAMES; k++) {
            const needOrder = await page.evaluate(([id, dest, dir]) => {
              const g = window.__game;
              const sim = g.sim;
              const [mx, my] = g.posTiles(id);
              const tx = dir > 0 ? dest[0] : dest[0] - 5;
              const ty = dir > 0 ? dest[1] : dest[1] - 5;
              if (Math.hypot(mx - tx, my - ty) < 1.2 || !sim.moving[id]) {
                g.queue({ type: 'move', ids: [id], x: tx, y: ty });
                return true;
              }
              return false;
            }, [m.unitId, dest, dir]);
            if (needOrder) dir = -dir;
            await page.evaluate((id) => {
              const g = window.__game;
              g.step(1);
              const [mx, my] = g.posTiles(id);
              g.centerOn(mx, my - 0.15);
            }, m.unitId);
            await page.waitForTimeout(60);
            const a = await page.evaluate((id) => {
              const g = window.__game;
              return { art: g.unitArt(id), pose: g.animation(id), screen: g.unitScreen(id) };
            }, m.unitId);
            if (a.pose?.clip === 'walk' && a.art?.resolvedClip === 'walk' && a.art?.visible && a.screen) {
              const [sx, sy] = a.screen;
              const x0 = Math.max(0, Math.min(1280 - GIF_W, Math.round(sx) - GIF_W / 2));
              const y0 = Math.max(0, Math.min(720 - GIF_H, Math.round(sy) - GIF_H / 2 - 20));
              await page.screenshot({ path: join(framesDir, `f-${String(n).padStart(2, '0')}.png`), clip: { x: x0, y: y0, width: GIF_W, height: GIF_H } });
              seen.push(`${a.art.sector}#${a.art.animFrame}`);
              n++;
            } else {
              n = 0;
            }
          }
          for (let i = n; i < GIF_FRAMES + 4; i++) rmSync(join(framesDir, `f-${String(i).padStart(2, '0')}.png`), { force: true });
          const gifPath = join(shotsDir, 'paket20-c4-merc-bram-tolliver-walk.gif');
          const webmPath = join(shotsDir, 'paket20-c4-merc-bram-tolliver-walk.webm');
          try {
            if (n < 12) throw new Error(`only ${n} consecutive walk frames`);
            const enc = await makeGif(framesDir, gifPath, webmPath);
            mr.gif = { file: 'docs/screenshots/paket20-c4-merc-bram-tolliver-walk.gif', webm: 'docs/screenshots/paket20-c4-merc-bram-tolliver-walk.webm', frames: n, size: [GIF_W, GIF_H], ...enc, seen };
          } catch (err) {
            mr.gif = { error: String(err), frames: n, seen };
          }
          rmSync(framesDir, { recursive: true, force: true });
        }
      } catch (err) {
        mr.error = String(err);
      }
      console.log('merc', m.key, JSON.stringify({ error: mr.error, art: mr.art && { unit: mr.art.unit, clip: mr.art.resolvedClip, animFrame: mr.art.animFrame, sector: mr.art.sector }, pick: mr.pick, gif: mr.gif && (mr.gif.error ?? { frames: mr.gif.frames, bytes: mr.gif.bytes }) }));
    }
    await ctx.close();
  }
} finally {
  await browser.close();
  if (server) {
    try {
      if (process.platform === 'win32') execFileSync('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
      else server.kill('SIGTERM');
    } catch {
      /* already gone */
    }
  }
}

report.finishedAt = new Date().toISOString();
writeFileSync(reportFile, JSON.stringify(report, null, 2));
console.log('errors', JSON.stringify(report.errors));
console.log('report', reportFile);
