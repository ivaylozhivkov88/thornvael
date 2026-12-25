/**
 * Paket 20 Claim 3 live proof: the six bosses (Morvessa, Velen, Matriarch Voss, Gorrathul,
 * Vesperion, Ashkarath) with the new paket20 multi-frame sheets in the real game
 * (production build, preview server, Playwright Chrome headless, 1280x720, quality=high).
 *
 * For each boss the probe loads a mission / world map that contains it, pauses the game,
 * teleports the hero 2-3 tiles from the boss (the game camera follows the hero), advances
 * single paused ticks (window.__game.step) and captures: two distinct walking directions
 * (full-page PNG named by the DIR16 sector the sprite is actually playing), an attack/cast
 * action frame, and a 16-frame clipped walking strip assembled into a GIF (ffmpeg).
 *
 * Run: node tools/paket20-c3-live.mjs --url=http://localhost:5321/thornvael/ --shots=docs/screenshots
 */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = arg('url', 'http://localhost:5321/thornvael/');
const shotsDir = arg('shots', 'docs/screenshots');
const reportFile = arg('report', 'C:/Users/SD/AppData/Local/Temp/opencode/p20-c3-live.json');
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
];

const report = { startedAt: new Date().toISOString(), errors: { page: [], console: [] }, bosses: {} };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

for (const boss of BOSSES) {
  const br = { shots: [], dirs: {}, extra: {}, gif: null, errors: [] };
  report.bosses[boss.key] = br;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => { br.errors.push(String(e)); report.errors.page.push(`${boss.key}: ${e}`); });
  page.on('console', (m) => { if (m.type() === 'error') { br.errors.push(m.text()); report.errors.console.push(`${boss.key}: ${m.text()}`); } });
  const shot = async (name) => {
    // Close any field-report / dialogue overlay with Space (never click panel buttons), then
    // make sure the game is still paused and the camera has settled on the hero.
    for (let i = 0; i < 8; i++) {
      const overlay = await page.locator('#gothic-dialogue:not([hidden]), #panel:visible').count().catch(() => 0);
      if (!overlay) break;
      await page.keyboard.press('Space');
      await page.waitForTimeout(220);
    }
    if (!(await page.evaluate(() => window.__game.paused?.()))) {
      await page.keyboard.press('Pause');
      await page.waitForTimeout(180);
    }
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

    const walkable = async (dx, dy) =>
      page.evaluate(([dx, dy, id]) => {
        const g = window.__game;
        const sim = g.sim;
        const map = sim.map;
        const [bx, by] = g.posTiles(id);
        const tx = Math.round(bx) + dx;
        const ty = Math.round(by) + dy;
        if (tx < 1 || ty < 1 || tx >= map.w - 1 || ty >= map.h - 1) return null;
        if (map.blocked && map.blocked[ty * map.w + tx]) return null;
        return [tx, ty];
      }, [dx, dy, id]);

    const placeHero = async (spot, id) => {
      await page.evaluate(([spot, id]) => {
        const g = window.__game;
        const sim = g.sim;
        if (sim.cb.hp[id] <= 0) sim.cb.hp[id] = sim.cb.hpMax[id];
        sim.place(0, spot[0], spot[1]);
        sim.cb.hp[0] = sim.cb.hpMax[0];
      }, [spot, id]);
      // Let the camera follow the hero to its new spot, then snap to the boss.
      await page.waitForTimeout(450);
    };

    // Two distinct walking directions: hero near the boss on compass sides; sample every tick
    // while the boss actually walks (resolvedClip walk, animFrame > 0, visible).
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
          // Keep the hero near the boss for framing: teleport hero 2 tiles further on the same side.
          captured.add(sec);
          const label = SECTOR_NAMES[sec] ?? `s${sec}`;
          br.dirs[label] = { sector: sec, animFrame: a.art.animFrame, frame: a.art.frame, pose: a.pose?.clip, hero: a.hero, boss: a.boss };
          await shot(`paket20-c3-${boss.short}-${label}.png`);
          break;
        }
      }
    }

    // Attack / cast action frame: hero adjacent, step until the attack clip (or the boss's
    // special/cast action for caster bosses) plays.
    let spotA = null;
    for (const [dx, dy] of [[0, 2], [1, 2], [-1, 2], [2, 0], [-2, 0], [0, 3], [2, 1], [-2, 1]]) {
      spotA = await walkable(dx, dy);
      if (spotA) break;
    }
    if (spotA) {
      await placeHero(spotA, id);
      let atk = null;
      let fallbackAction = null;
      const atkTrace = [];
      for (let k = 0; k < 120; k++) {
        await page.evaluate(() => window.__game.step(1));
        await page.waitForTimeout(35);
        const a = await page.evaluate((id) => {
          const g = window.__game;
          const sim = g.sim;
          sim.cb.hp[0] = sim.cb.hpMax[0];
          return { art: g.unitArt(id), pose: g.animation?.(id) };
        }, id);
        atkTrace.push(`${k}:${a.pose?.clip}(${a.pose?.age})/${a.art?.resolvedClip}#${a.art?.animFrame}`);
        if (!a.art?.visible) continue;
        if (a.art.resolvedClip === 'attack') {
          if (a.art.frameCount === 1 || a.art.animFrame === 1) { atk = a; break; }
          if (!fallbackAction) fallbackAction = a;
        } else if ((a.art.resolvedClip === 'special' || a.pose?.clip === 'cast') && (a.art.frameCount === 1 || a.art.animFrame >= 1)) {
          if (!fallbackAction) fallbackAction = a;
        }
      }
      const pick = atk ?? fallbackAction;
      br.extra.attack = pick;
      br.extra.attackTrace = atkTrace.slice(-20);
      if (pick) await shot(`paket20-c3-${boss.short}-attack.png`);
    }

    // Walk GIF: keep the boss walking toward the hero and grab 16 clipped frames of the cycle
    // around the screen centre (where the hero camera keeps the boss nearby).
    let gifSpot = await walkable(0, 2);
    if (!gifSpot) gifSpot = await walkable(2, 0);
    if (gifSpot) {
      const framesDir = join(tmpdir(), `p20-c3-gif-${boss.short}`);
      rmSync(framesDir, { recursive: true, force: true });
      mkdirSync(framesDir, { recursive: true });
      await placeHero(gifSpot, id);
      for (let k = 0; k < 30; k++) {
        await page.evaluate(() => window.__game.step(1));
        await page.waitForTimeout(35);
        const a = await page.evaluate((id) => {
          const g = window.__game;
          g.sim.cb.hp[0] = g.sim.cb.hpMax[0];
          return g.unitArt(id);
        }, id);
        if (a?.resolvedClip === 'walk' && a?.visible && a?.animFrame > 0) break;
      }
      let n = 0;
      const seen = [];
      for (let k = 0; k < 16; k++) {
        const a = await page.evaluate((id) => {
          const g = window.__game;
          g.step(1);
          g.sim.cb.hp[0] = g.sim.cb.hpMax[0];
          return g.unitArt(id);
        }, id);
        await page.waitForTimeout(35);
        seen.push(`${a?.resolvedClip}#${a?.animFrame}@${a?.sector}`);
        await page.screenshot({ path: join(framesDir, `f-${String(n).padStart(2, '0')}.png`), clip: { x: 420, y: 190, width: 440, height: 380 } });
        n++;
      }
      const gifPath = join(shotsDir, `paket20-c3-${boss.short}-walk.gif`);
      try {
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '12', '-i', join(framesDir, 'f-%02d.png'), '-vf', 'split[s0][s1];[s0]palettegen=max_colors=128[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4', gifPath], { stdio: 'pipe' });
        br.gif = { file: `docs/screenshots/paket20-c3-${boss.short}-walk.gif`, frames: n, seen };
      } catch (e) {
        br.gif = { error: String(e), frames: n, seen };
      }
      rmSync(framesDir, { recursive: true, force: true });
    }

    br.finalArt = await page.evaluate((id) => window.__game.unitArt(id), id);
    br.final = await page.evaluate(() => ({ loaded: window.__game.paket12Loaded(), zoom: window.__game.zoom() }));
  } catch (e) {
    br.error = String(e);
  }
  await ctx.close();
  console.log(boss.key, JSON.stringify({ error: br.error, dirs: Object.keys(br.dirs), attack: br.extra.attack?.art ? `${br.extra.attack.art.resolvedClip}#${br.extra.attack.art.animFrame}` : null, attackTrace: br.extra.attackTrace?.slice(-4), gif: br.gif?.frames ?? null, unit: br.finalArt?.unit ?? null }));
}

await browser.close();
report.endedAt = new Date().toISOString();
writeFileSync(reportFile, JSON.stringify(report, null, 2));
console.log('errors', JSON.stringify(report.errors));
