/**
 * Paket 20 Claim 3 live proof: the six bosses (Morvessa, Velen, Matriarch Voss, Gorrathul,
 * Vesperion, Ashkarath) with the new paket20 multi-frame sheets in the real game
 * (production build, preview server, Playwright Chrome headless, 1280x720, quality=high).
 *
 * For each boss the probe loads a mission / world map that contains it, pauses the game,
 * teleports the hero next to the boss (the game camera follows the hero), advances single
 * paused ticks (window.__game.step) and captures: two distinct walking directions (full-page
 * PNG named by the DIR16 sector the sprite is actually playing), an attack/cast action frame
 * (full-page PNG), and a 16-frame 800x600 walking GIF centred on the boss (ffmpeg).
 *
 * Run: node tools/paket20-c3-live.mjs --url=http://localhost:5321/thornvael/ --shots=docs/screenshots
 * Subset: --only=morvessa,vesperion --parts=attack,gif   (parts: walk,attack,gif; default all)
 *
 * Notes (probe-only, no sim/render hooks were added):
 * - `window.__game.order('hold')` + `sim.place(0, ...)` are the existing debug-bridge / sim
 *   methods the probe already used. Caster bosses (Morvessa, Vesperion, Ashkarath) are enemy
 *   "hexer_caster" packs: the tactical bot orders Retreat whenever the hero is within 3.5 tiles
 *   on its planning tick (tick % 10 === 3), so with the hero parked 2 tiles away they kite
 *   forever and never show an attack pose. For the attack frame the probe therefore keeps the
 *   hero on Hold, places it adjacent on normal ticks and pulls it ~5 tiles out on the planning
 *   tick (tick % 10 === 3). Whichever action clip the atlas resolves then plays: Vesperion
 *   (no spells) commits to a melee blow -> `attack` pose with the legacy `attack` sheet;
 *   Morvessa (knows spells) normally casts from range -> `cast` pose with the legacy `special`
 *   sheet, or a windup `attack` if it gets a tick within reach before the retreat order.
 * - Attack PNG: the hero holds on Hold, the camera is centred on the boss (slightly above it)
 *   so the whole boss sprite fits in the 1280x720 frame at zoom 3.
 * - Walk GIF: the hero is parked on Hold (`queue({type:'order', order:'hold', ids:[0]})`),
 *   the camera is locked on the boss (`setCameraFollow(false)` + `centerOn(bx, by - 0.45)`)
 *   and the 800x600 crop is taken around the boss screen position, so the full 396 px boss
 *   cell is inside the frame; only consecutive ticks where the boss is really moving (pose
 *   walk + resolvedClip walk) become frames (16 = one full 8-frame walk cycle, 2 ticks each).
 *   When the boss stops in reach (attack/cast) the streak restarts and the hero is nudged to
 *   another tile (~2 or ~5 tiles away) every 4 stationary ticks so the boss has to march again.
 *   The GIF is re-encoded from the largest palette that stays under the repo's 3 MB limit.
 */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = arg('url', 'http://localhost:5321/thornvael/');
const shotsDir = arg('shots', 'docs/screenshots');
const reportFile = arg('report', 'C:/Users/SD/AppData/Local/Temp/opencode/p20-c3-live.json');
const onlyArg = arg('only', '');
const partsArg = arg('parts', 'walk,attack,gif');
const only = onlyArg ? new Set(onlyArg.split(',').filter(Boolean)) : null;
const parts = new Set(partsArg.split(',').filter(Boolean));
mkdirSync(shotsDir, { recursive: true });

/** DIR16 sector index -> short direction label. */
const SECTOR_NAMES = ['s', 'sse', 'se', 'ese', 'e', 'ene', 'ne', 'nne', 'n', 'nnw', 'nw', 'wnw', 'w', 'wsw', 'sw', 'ssw'];

const BOSSES = [
  { key: 'morvessa', unit: 'paket12-001', short: 'morvessa', query: 'mission=m11', match: { family: 'morvessa' } },
  { key: 'velen', unit: 'paket12-005', short: 'velen', query: 'mission=act1-world', match: { family: 'velen', boss: true } },
  { key: 'voss', unit: 'paket12-010', short: 'voss', query: 'mission=act2-world', match: { family: 'maggot-swarm', boss: true } },
  { key: 'gorrathul', unit: 'paket12-002', short: 'gorrathul', query: 'mission=gullet-of-dunes', match: { family: 'gorrathul' } },
  { key: 'vesperion', unit: 'paket12-003', short: 'vesperion', query: 'mission=drowned-choir', match: { family: 'vesperion' } },
  { key: 'ashkarath', unit: 'paket12-004', short: 'ashkarath', query: 'mission=cinder-throne', match: { family: 'ashkarath' } },
].filter((b) => !only || only.has(b.key));

/** Wide GIF frame: full boss cell (132 px display cell at zoom 3 = 396 px) + surroundings. */
const GIF_W = 800;
const GIF_H = 600;
const GIF_FRAMES = 16;
/** check-repo limit for committed binaries is 3 MB; fall back to smaller palettes until under it. */
const GIF_MAX_BYTES = Math.floor(2.9 * 1024 * 1024);
const GIF_VARIANTS = [
  'split[s0][s1];[s0]palettegen=max_colors=128:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle',
  'split[s0][s1];[s0]palettegen=max_colors=96:stats_mode=diff[p];[s1][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle',
  'split[s0][s1];[s0]palettegen=max_colors=64:stats_mode=diff[p];[s1][p]paletteuse=dither=none:diff_mode=rectangle',
  'split[s0][s1];[s0]palettegen=max_colors=48:stats_mode=diff[p];[s1][p]paletteuse=dither=none:diff_mode=rectangle',
];

const report = { startedAt: new Date().toISOString(), errors: { page: [], console: [] }, bosses: {} };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

for (const boss of BOSSES) {
  const br = { parts: [...parts], shots: [], dirs: {}, extra: {}, gif: null, errors: [] };
  report.bosses[boss.key] = br;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { br.errors.push(String(e)); report.errors.page.push(`${boss.key}: ${e}`); });
  page.on('console', (m) => { if (m.type() === 'error') { br.errors.push(m.text()); report.errors.console.push(`${boss.key}: ${m.text()}`); } });
  const closeOverlays = async () => {
    // Close any field-report / dialogue overlay with Space (never click panel buttons).
    for (let i = 0; i < 8; i++) {
      const overlay = await page.locator('#gothic-dialogue:not([hidden]), #panel:visible').count().catch(() => 0);
      if (!overlay) break;
      await page.keyboard.press('Space');
      await page.waitForTimeout(220);
    }
  };
  const ensurePaused = async () => {
    if (!(await page.evaluate(() => window.__game.paused?.()))) {
      await page.keyboard.press('Pause');
      await page.waitForTimeout(180);
    }
  };
  const shot = async (name) => {
    // Close overlays first, then make sure the game is still paused and the camera settled.
    await closeOverlays();
    await ensurePaused();
    await page.waitForTimeout(280);
    await page.screenshot({ path: join(shotsDir, name) });
    br.shots.push(name);
  };
  try {
    await page.goto(`${base}?${boss.query}&hero=warrior,m,medium&playtest=1&quality=high`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 120000 });
    await page.waitForTimeout(1600);
    // Advance intro dialogue with Space only (never click panel buttons: that can end the mission).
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
    br.paused = await page.evaluate(() => window.__game.paused?.());
    if (!br.paused) throw new Error('game not paused');

    const found = await page.evaluate((m) => {
      const g = window.__game;
      const sim = g.sim;
      const ids = [];
      for (let i = 0; i < sim.count; i++) {
        if (sim.cb.family[i] !== m.family) continue;
        if (m.boss && !(sim.cb.bossMods[i] ?? []).includes('boss')) continue;
        const [x, y] = g.posTiles(i);
        ids.push({ id: i, x, y });
      }
      return ids;
    }, boss.match);
    br.found = found;
    if (found.length === 0) throw new Error(`boss family not found: ${JSON.stringify(boss.match)}`);
    const id = found[0].id;

    // Reveal fog, keep every unit alive (no mission-complete panel), park the hero next to the boss.
    await page.evaluate((id) => {
      const g = window.__game;
      const sim = g.sim;
      const [bx, by] = g.posTiles(id);
      try { sim.explored?.fill(1); sim.visible?.fill(1); } catch {}
      for (let i = 0; i < sim.count; i++) {
        if (sim.cb.hp[i] > 0) { sim.cb.hpMax[i] = Math.max(sim.cb.hpMax[i], 90000); sim.cb.hp[i] = sim.cb.hpMax[i]; }
      }
      sim.place(0, Math.round(bx), Math.round(by) + 2);
      g.centerOn(bx, by);
    }, id);

    let art = null;
    for (let k = 0; k < 120; k++) {
      await page.evaluate(() => window.__game.step(1));
      art = await page.evaluate((id) => window.__game.unitArt(id), id);
      if (art?.kind === 'paket12-actor' && art.unit === boss.unit) break;
      await page.waitForTimeout(60);
    }
    br.art = art;
    br.loaded = await page.evaluate(() => window.__game.paket12Loaded());
    if (!art || art.unit !== boss.unit) throw new Error(`boss atlas not loaded: ${JSON.stringify(art)}`);

    // Max zoom (3) through the real mouse wheel so the 132 px boss cell renders at 396 px.
    // (Close any intro panel first: it can sit over the canvas and swallow the wheel.)
    await closeOverlays();
    await ensurePaused();
    for (let attempt = 0; attempt < 3 && (await page.evaluate(() => window.__game.zoom())) < 3; attempt++) {
      await closeOverlays();
      await ensurePaused();
      await page.mouse.move(640, 250);
      for (let i = 0; i < 4; i++) {
        const z = await page.evaluate(() => window.__game.zoom());
        if (z >= 3) break;
        await page.mouse.wheel(0, -240);
        await page.waitForTimeout(160);
      }
    }
    br.zoom = await page.evaluate(() => window.__game.zoom());

    const walkable = async (dx, dy, fromId = id) =>
      page.evaluate(([dx, dy, id]) => {
        const g = window.__game;
        const sim = g.sim;
        const map = sim.map;
        const [bx, by] = g.posTiles(id);
        const tx = Math.round(bx) + dx;
        const ty = Math.round(by) + dy;
        if (tx < 1 || ty < 1 || tx >= map.w - 1 || ty >= map.h - 1) return null;
        if (map.blocked?.[ty * map.w + tx]) return null;
        return [tx, ty];
      }, [dx, dy, fromId]);

    const placeHero = async (spot, id) => {
      await page.evaluate(([spot, id]) => {
        const g = window.__game;
        const sim = g.sim;
        if (sim.cb.hp[id] <= 0) sim.cb.hp[id] = sim.cb.hpMax[id];
        sim.place(0, spot[0], spot[1]);
        sim.cb.hp[0] = sim.cb.hpMax[0];
      }, [spot, id]);
      // Let the camera follow the hero to its new spot.
      await page.waitForTimeout(450);
    };

    // ---- walk: two distinct walking directions (full-page PNG) ----
    if (parts.has('walk')) {
      const captured = new Set();
      const dirSpots = [
        [0, 2], [0, 3], [1, 2], [-1, 2],
        [2, 0], [3, 0], [2, 1], [2, -1],
        [-2, 0], [-3, 0], [-2, 1], [-2, -1],
        [0, -2], [0, -3], [1, -2], [-1, -2],
        [2, 2], [-2, 2], [2, -2], [-2, -2],
      ];
      for (const [dx, dy] of dirSpots) {
        if (captured.size >= 2) break;
        const spot = await walkable(dx, dy);
        if (!spot) continue;
        await placeHero(spot, id);
        for (let k = 0; k < 35 && captured.size < 2; k++) {
          await page.evaluate(() => window.__game.step(1));
          await page.waitForTimeout(35);
          const a = await page.evaluate((id) => {
            const g = window.__game;
            const sim = g.sim;
            sim.cb.hp[0] = sim.cb.hpMax[0];
            return { art: g.unitArt(id), pose: g.animation?.(id), moving: !!sim.moving[id], hero: g.posTiles(0), boss: g.posTiles(id) };
          }, id);
          const sec = a.art?.sector;
          if (a.art?.resolvedClip === 'walk' && a.art?.animFrame > 0 && a.art?.visible && sec >= 0 && !captured.has(sec)) {
            captured.add(sec);
            const label = SECTOR_NAMES[sec] ?? `s${sec}`;
            br.dirs[label] = { sector: sec, animFrame: a.art.animFrame, frame: a.art.frame, pose: a.pose?.clip, hero: a.hero, boss: a.boss };
            await shot(`paket20-c3-${boss.short}-${label}.png`);
            break;
          }
        }
      }
    }

    // ---- attack / cast action frame ----
    if (parts.has('attack')) {
      const plan = await page.evaluate((id) => {
        const g = window.__game;
        const sim = g.sim;
        const map = sim.map;
        const [bx0, by0] = g.posTiles(id);
        const bx = Math.round(bx0);
        const by = Math.round(by0);
        const offs = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
        for (const [dx, dy] of offs) {
          const tx = bx + dx;
          const ty = by + dy;
          if (tx < 1 || ty < 1 || tx >= map.w - 1 || ty >= map.h - 1) continue;
          if (map.blocked?.[ty * map.w + tx]) continue;
          // Adjacent tile for the attack ticks; a far tile (~5 tiles) for the bot's planning tick.
          return { sx: tx, sy: ty, ax: bx + dx * 5, ay: by + dy * 5 };
        }
        return null;
      }, id);
      br.attackPlan = plan;
      if (plan) {
        await page.evaluate((plan) => {
          const g = window.__game;
          const sim = g.sim;
          g.setCameraFollow(true);
          sim.place(0, plan.sx, plan.sy);
          sim.cb.hp[0] = sim.cb.hpMax[0];
          g.order('hold');
          window.__attackPin = [plan.sx, plan.sy, plan.ax, plan.ay];
        }, plan);
        const atkTrace = [];
        let pick = null;
        for (let k = 0; k < 160 && !pick; k++) {
          await page.evaluate(() => {
            const g = window.__game;
            const sim = g.sim;
            g.step(1);
            const pin = window.__attackPin;
            if (pin) {
              // Enemy bot re-plans every 10 ticks (pre-step tick % 10 === 3): keep the hero out
              // of the caster's 3.5-tile kite radius on that tick, adjacent on all others.
              if (sim.tick % 10 === 3) sim.place(0, pin[2], pin[3]);
              else sim.place(0, pin[0], pin[1]);
            }
            sim.cb.hp[0] = sim.cb.hpMax[0];
          });
          await page.waitForTimeout(45);
          const a = await page.evaluate((id) => {
            const g = window.__game;
            return { art: g.unitArt(id), pose: g.animation(id), tick: g.sim.tick };
          }, id);
          atkTrace.push(`${k}:${a.pose?.clip}(${a.pose?.age})/${a.art?.resolvedClip}#${a.art?.animFrame}`);
          if (!a.art?.visible || a.art.resolvedClip === 'walk') continue;
          const melee = a.pose?.clip === 'attack' && a.art.resolvedClip === 'attack';
          const cast = a.pose?.clip === 'cast' && (a.art.resolvedClip === 'special' || a.art.resolvedClip === 'attack');
          if (melee || cast) pick = a;
        }
        br.extra.attack = pick;
        br.extra.attackTrace = atkTrace.slice(-30);
        if (pick) {
          await closeOverlays();
          await ensurePaused();
          await page.evaluate((id) => {
            const g = window.__game;
            const [bx, by] = g.posTiles(id);
            g.setCameraFollow(false);
            // Centre slightly above the boss so its full 396 px cell fits in 720 px at zoom 3.
            g.centerOn(bx, by - 0.35);
          }, id);
          await page.waitForTimeout(260);
          const name = `paket20-c3-${boss.short}-attack.png`;
          await page.screenshot({ path: join(shotsDir, name) });
          br.shots.push(name);
          br.extra.attackShot = await page.evaluate((id) => {
            const g = window.__game;
            return { art: g.unitArt(id), pose: g.animation(id), screen: g.unitScreen(id), zoom: g.zoom() };
          }, id);
        }
      }
    }

    // ---- walk GIF: 16 consecutive walk ticks, 800x600 crop centred on the boss ----
    if (parts.has('gif')) {
      const cands = [];
      for (const [dx, dy] of [[0, 2], [5, 0], [0, 5], [0, -2], [-5, 0], [0, -5], [3, 4], [-3, 4], [3, -4], [-3, -4], [4, 0], [-4, 0], [0, 4], [2, 0], [-2, 0]]) {
        const s = await walkable(dx, dy);
        if (s) cands.push(s);
      }
      if (cands.length > 0) {
        const framesDir = join(tmpdir(), `p20-c3-gif-${boss.short}`);
        rmSync(framesDir, { recursive: true, force: true });
        mkdirSync(framesDir, { recursive: true });
        // Hero parked on Hold through the bridge queue; camera locked on the boss so the whole
        // 396 px display cell fits in the 800x600 crop (the hero stays in frame when near).
        await page.evaluate(() => {
          const g = window.__game;
          window.__attackPin = null;
          g.setCameraFollow(false);
          g.queue({ type: 'order', order: 'hold', ids: [0] });
        });
        let n = 0;
        let still = 0;
        let cand = 0;
        let placed = -1;
        let ticks = 0;
        const seen = [];
        for (let k = 0; k < 700 && n < GIF_FRAMES; k++) {
          ticks = k + 1;
          if (placed !== cand) {
            placed = cand;
            await page.evaluate((spot) => {
              const g = window.__game;
              g.sim.place(0, spot[0], spot[1]);
              g.sim.cb.hp[0] = g.sim.cb.hpMax[0];
            }, cands[cand % cands.length]);
          }
          await page.evaluate(() => window.__game.step(1));
          await page.waitForTimeout(50);
          await page.evaluate((id) => {
            const g = window.__game;
            const sim = g.sim;
            sim.cb.hp[0] = sim.cb.hpMax[0];
            const [bx, by] = g.posTiles(id);
            g.centerOn(bx, by - 0.45);
          }, id);
          await page.waitForTimeout(70);
          const a = await page.evaluate((id) => {
            const g = window.__game;
            return { art: g.unitArt(id), pose: g.animation(id), screen: g.unitScreen(id) };
          }, id);
          // Only ticks where the boss is really walking (pose walk + walk clip) become frames.
          if (a.pose?.clip === 'walk' && a.art?.resolvedClip === 'walk' && a.art?.visible && a.screen) {
            const [sx, sy] = a.screen;
            const x0 = Math.max(0, Math.min(1280 - GIF_W, Math.round(sx) - GIF_W / 2));
            const y0 = Math.max(0, Math.min(720 - GIF_H, Math.round(sy) - 400));
            await page.screenshot({ path: join(framesDir, `f-${String(n).padStart(2, '0')}.png`), clip: { x: x0, y: y0, width: GIF_W, height: GIF_H } });
            seen.push(`${a.art.sector}#${a.art.animFrame}@${x0},${y0}`);
            n++;
            still = 0;
          } else {
            // Not walking (attack/cast/in reach): restart the streak and nudge the hero to the
            // next candidate tile after a few stationary ticks so the boss has to march again.
            n = 0;
            still++;
            if (still >= 4) { still = 0; cand++; }
          }
        }
        for (let i = n; i < GIF_FRAMES + 4; i++) rmSync(join(framesDir, `f-${String(i).padStart(2, '0')}.png`), { force: true });
        const gifPath = join(shotsDir, `paket20-c3-${boss.short}-walk.gif`);
        try {
          if (n < 12) throw new Error(`only ${n} consecutive walk frames in ${ticks} ticks`);
          let variant = 'none';
          let bytes = 0;
          for (let gi = 0; gi < GIF_VARIANTS.length; gi++) {
            execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '12', '-i', join(framesDir, 'f-%02d.png'), '-vf', GIF_VARIANTS[gi], gifPath], { stdio: 'pipe' });
            variant = `v${gi}`;
            bytes = statSync(gifPath).size;
            if (bytes <= GIF_MAX_BYTES) break;
          }
          br.gif = { file: `docs/screenshots/paket20-c3-${boss.short}-walk.gif`, frames: n, size: [GIF_W, GIF_H], ticks, bytes, variant, seen };
        } catch (e) {
          br.gif = { error: String(e), frames: n, ticks, seen };
        }
        rmSync(framesDir, { recursive: true, force: true });
      }
    }

    br.finalArt = await page.evaluate((id) => window.__game.unitArt(id), id);
    br.final = await page.evaluate(() => ({ loaded: window.__game.paket12Loaded(), zoom: window.__game.zoom() }));
  } catch (e) {
    br.error = String(e);
  }
  await ctx.close();
  console.log(boss.key, JSON.stringify({
    error: br.error,
    zoom: br.zoom,
    dirs: Object.keys(br.dirs),
    attack: br.extra.attack?.art ? `${br.extra.attack.art.resolvedClip}#${br.extra.attack.art.animFrame} (pose ${br.extra.attack.pose?.clip}/${br.extra.attack.pose?.age})` : null,
    attackTrace: br.extra.attackTrace?.slice(-4),
    gif: br.gif ? { frames: br.gif.frames, ticks: br.gif.ticks, bytes: br.gif.bytes, variant: br.gif.variant, error: br.gif.error } : null,
    unit: br.finalArt?.unit ?? null,
  }));
}

await browser.close();
report.endedAt = new Date().toISOString();
writeFileSync(reportFile, JSON.stringify(report, null, 2));
console.log('errors', JSON.stringify(report.errors));
