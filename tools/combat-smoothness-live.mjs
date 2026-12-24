/**
 * Live Playwright probe + screenshot/video capture for D2 combat smoothness.
 *
 * Usage (preview server must be running):
 *   node tools/combat-smoothness-live.mjs --url http://127.0.0.1:5304 --label after --prefix combat-smooth-after --reduced --video
 *   node tools/combat-smoothness-live.mjs --url http://127.0.0.1:5303 --label before --prefix combat-smooth-before
 *
 * The probe drives the real paused build through the debug bridge (`__game.queue`,
 * `__game.step`, `__game.animation`, `__game.unitArt`, `__game.feel`) at 1280x720.
 * It freezes the nearest pack with the debug bridge only to isolate one enemy;
 * all movement/attacks/damage still run through the real Sim and Renderer.
 */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const argv = process.argv.slice(2);
const arg = (name, fallback = '') => {
  const i = argv.findIndex((a) => a === `--${name}` || a.startsWith(`--${name}=`));
  if (i < 0) return fallback;
  if (argv[i].includes('=')) return argv[i].slice(name.length + 3);
  return argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : '1';
};
const flag = (name) => argv.includes(`--${name}`);
const URL_BASE = arg('url', 'http://127.0.0.1:5304');
const LABEL = arg('label', 'after');
const PREFIX = arg('prefix', `combat-smooth-${LABEL}`);
const DOCS = resolve('docs');
const SHOTS = resolve(DOCS, 'screenshots');
const VIEW = { width: 1280, height: 720 };

await mkdir(SHOTS, { recursive: true });

const errors = [];
function watch(page) {
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
}

async function boot(page) {
  await page.goto(`${URL_BASE}/thornvael/?hero=warrior,m,medium`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__game?.unitArt && window.__game.unitArt(0), null, { timeout: 30000 });
  await page.locator('#btn-controls').click();
  await page.keyboard.press('Pause');
  await page.waitForFunction(() => window.__game.paused(), null, { timeout: 5000 });
  // Probe isolation: every diagnostic step re-asserts Still on all non-hero units after AI orders.
  await page.evaluate(() => {
    const g = window.__game;
    if (g.__probeHoldWrapped) return;
    const orig = g.step;
    g.step = (n = 1) => {
      const s = g.sim;
      const h = s.hero?.id ?? 0;
      const ids = [];
      for (let j = 0; j < s.count; j++) if (j !== h) ids.push(j);
      let last = 0;
      for (let k = 0; k < n; k++) {
        g.queue({ type: 'order', order: 'still', ids });
        last = orig.call(g, 1);
      }
      return last;
    };
    g.__probeHoldWrapped = true;
  });
}

async function frame(page) {
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(null))));
}
async function frames(page, n = 2) {
  for (let i = 0; i < n; i++) await frame(page);
}
async function snap(page, name) {
  const path = join(SHOTS, `${PREFIX}-${name}.png`);
  await page.screenshot({ path });
  return path;
}

/** Move the hero next to the nearest pack, isolate one target, center camera. */
async function setupArena(page) {
  const first = await page.evaluate(() => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    let best = -1;
    let bd = Infinity;
    for (let i = 0; i < s.count; i++) {
      if (s.team[i] !== 1 || s.cb.hp[i] <= 0 || s.hidden[i]) continue;
      const d = Math.hypot(s.x[i] - s.x[h], s.y[i] - s.y[h]);
      if (d < bd) { bd = d; best = i; }
    }
    const tx = s.x[best] / 256;
    const ty = s.y[best] / 256;
    g.queue({ type: 'move', ids: [h], x: tx - 1.5, y: ty, loose: true });
    return { target: best, tx, ty };
  });
  let near = null;
  for (let k = 0; k < 70; k++) {
    await page.evaluate(() => window.__game.step(5));
    near = await page.evaluate(() => {
      const g = window.__game;
      const s = g.sim;
      const h = s.hero.id;
      let best = -1;
      let bd = Infinity;
      for (let i = 0; i < s.count; i++) {
        if (s.team[i] !== 1 || s.cb.hp[i] <= 0 || s.hidden[i]) continue;
        const d = Math.hypot(s.x[i] - s.x[h], s.y[i] - s.y[h]);
        if (d < bd) { bd = d; best = i; }
      }
      return { target: best, dist: bd / 256, moving: s.moving[h], tick: s.tick };
    });
    if (near.dist <= 2.35 || !near.moving) break;
  }
  const target = near.target >= 0 ? near.target : first.target;
  await page.evaluate((target) => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    const cb = s.cb;
    // Isolate one enemy: stop every unit (and the packed target), keep the hero at rest.
    for (let i = 0; i < s.count; i++) {
      cb.ord[i] = 8; // Ord.Still
      cb.tgt[i] = -1;
      s.stop(i);
    }
    cb.ord[h] = 8;
    cb.tgt[h] = -1;
    s.stop(h);
    cb.hp[h] = cb.hpMax[h];
    if (cb.hp[target] > 0) cb.hp[target] = cb.hpMax[target];
  }, target);
  // Let any pre-freeze attack/action timers expire so the isolated duel starts from stand.
  await page.evaluate(() => window.__game.step(10));
  await page.evaluate((target) => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    g.centerOn((s.x[h] + s.x[target]) / 512, (s.y[h] + s.y[target]) / 512);
  }, target);
  await page.waitForFunction((t) => window.__game.unitArt(t)?.resolvedClip, target, { timeout: 10000 }).catch(() => {});
  await frames(page, 4);
  return { ...near, target, initialTarget: first.target };
}

/** Sprite offset from the raw interpolated world position (0,0 when undisturbed). */
async function spriteOffset(page, id) {
  return page.evaluate((id) => {
    const g = window.__game;
    const s = g.sim;
    const screen = g.unitScreen(id);
    const tile = g.tile(s.x[id] / 256, s.y[id] / 256);
    const zoom = g.zoom();
    if (!screen) return { visible: false, dx: null, dy: null, screen: null, tile };
    return {
      visible: true,
      dx: Math.round(screen[0] - tile[0]),
      dy: Math.round(screen[1] - (tile[1] - 6 * zoom)),
      screen,
      tile,
    };
  }, id);
}

async function hitStopInfo(page) {
  return page.evaluate(() => {
    const feel = window.__game.feel();
    const read = (kind) => {
      try {
        const v = feel.hitStopMs(kind);
        return Number.isFinite(v) ? v : null;
      } catch {
        return null;
      }
    };
    return {
      nowFrozen: feel.isFrozen(performance.now()),
      hit: read('hit'),
      heavy: read('heavy'),
      crit: read('crit'),
      kill: read('kill'),
      bossDeath: read('bossDeath'),
    };
  });
}

/** Capture impact/recovery/windup/move/death/corpse evidence on one page. */
async function runCombatScenario(page, report) {
  await boot(page);
  const arena = await setupArena(page);
  await page.evaluate(() => {
    const g = window.__game;
    if (g.__probeHoldWrapped) return;
    const orig = g.step;
    g.step = (n = 1) => {
      const s = g.sim;
      const h = s.hero?.id ?? 0;
      const ids = [];
      for (let j = 0; j < s.count; j++) if (j !== h) ids.push(j);
      let last = 0;
      for (let k = 0; k < n; k++) {
        g.queue({ type: 'order', order: 'still', ids });
        last = orig.call(g, 1);
      }
      return last;
    };
    g.__probeHoldWrapped = true;
  });
  const target = arena.target;
  report.arena = arena;

  const before = await page.evaluate((t) => {
    const g = window.__game;
    const h = g.sim.hero.id;
    return {
      pose: { ...g.animation(h) },
      targetPose: { ...g.animation(t) },
      art: g.unitArt(h) ?? null,
      targetArt: g.unitArt(t) ?? null,
    };
  }, target);
  report.beforeHit = { pose: before.pose, targetPose: before.targetPose };
  report.targetOffsetBefore = await spriteOffset(page, target);

  await page.evaluate((t) => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    s.cb.cd[h] = 0;
    g.queue({ type: 'order', order: 'attack', ids: [h], target: t });
  }, target);

  let impact1 = null;
  let windup = null;
  let secondImpact = null;
  let recovery = null;
  let traceCount = 0;
  for (let t = 0; t < 80; t++) {
    const st = await page.evaluate((target) => {
      const g = window.__game;
      const s = g.sim;
      const h = s.hero.id;
      const beforeHp = s.cb.hp[target];
      g.step(1);
      return {
        tick: s.tick,
        cd: s.cb.cd[h],
        moving: s.moving[h],
        pose: { ...g.animation(h) },
        targetHp: s.cb.hp[target],
        targetHpBefore: beforeHp,
        targetPose: { ...g.animation(target) },
      };
    }, target);
    traceCount++;
    const p = st.pose;
    const windupLike = p.attackPhase === 'windup';
    const impactLike = p.clip === 'attack' && p.age === 0;
    if (!impact1 && impactLike) {
      await frame(page);
      impact1 = {
        ...st,
        offset: await spriteOffset(page, target),
        targetArt: await page.evaluate((tt) => window.__game.unitArt(tt), target),
        hitStop: await hitStopInfo(page),
      };
      report.impact = impact1;
      report.shots = report.shots ?? [];
      report.shots.push(await snap(page, 'impact'));
      report.shots.push(await snap(page, 'hit-reaction'));
      continue;
    }
    if (impact1 && !windup && windupLike) {
      windup = st;
      await frame(page);
      report.windup = {
        ...st,
        art: await page.evaluate(() => window.__game.unitArt(window.__game.sim.hero.id)),
      };
      report.shots.push(await snap(page, 'windup'));
      continue;
    }
    if (windup && !secondImpact && impactLike) {
      secondImpact = st;
      await frame(page);
      report.secondImpact = st;
      break;
    }
    // Base build has no attackPhase/windup field: stop at recovery age 2 of the first swing.
    if (impact1 && impact1.pose.attackPhase === undefined && !windup && p.clip === 'attack' && p.age >= 2) {
      recovery = st;
      await frame(page);
      report.recovery = { ...st, art: await page.evaluate(() => window.__game.unitArt(window.__game.sim.hero.id)) };
      report.shots.push(await snap(page, 'recovery'));
      break;
    }
  }
  if (impact1 && windup && secondImpact) {
    await page.evaluate(() => window.__game.step(2));
    await frame(page);
    recovery = await page.evaluate(() => {
      const g = window.__game;
      const s = g.sim;
      const h = s.hero.id;
      return { tick: s.tick, cd: s.cb.cd[h], moving: s.moving[h], pose: { ...g.animation(h) } };
    });
    report.recovery = { ...recovery, art: await page.evaluate(() => window.__game.unitArt(window.__game.sim.hero.id)) };
    report.shots.push(await snap(page, 'recovery'));
  }
  report.traceCount = traceCount;

  // Movement during attack/recovery: a move order must never wait for the swing.
  const moveOrigin = await page.evaluate((len) => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    const origin = g.posTiles(h);
    const hx = s.x[h] / 256;
    const hy = s.y[h] / 256;
    const tx = s.x[len] / 256;
    const ty = s.y[len] / 256;
    const dx = hx - tx;
    const dy = hy - ty;
    const d = Math.hypot(dx, dy) || 1;
    g.queue({ type: 'move', ids: [h], x: hx + (dx / d) * 2.5, y: hy + (dy / d) * 2.5, loose: true });
    return origin;
  }, target);
  await page.evaluate(() => window.__game.step(1));
  await frame(page);
  const moveStart = await page.evaluate((x0) => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    const now = g.posTiles(h);
    return {
      tick: s.tick,
      cd: s.cb.cd[h],
      moving: s.moving[h],
      pose: { ...g.animation(h) },
      art: g.unitArt(h) ?? null,
      movedTiles: Math.hypot(now[0] - x0[0], now[1] - x0[1]),
      start: x0,
      now,
    };
  }, moveOrigin);
  report.moveDuringRecoveryStart = moveStart;
  report.shots.push(await snap(page, 'move-during-recovery'));
  await page.evaluate(() => window.__game.step(6));
  await frame(page);
  const moveAfter = await page.evaluate((x0) => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    const now = g.posTiles(h);
    return {
      tick: s.tick,
      cd: s.cb.cd[h],
      moving: s.moving[h],
      pose: { ...g.animation(h) },
      art: g.unitArt(h) ?? null,
      movedTiles: Math.hypot(now[0] - x0[0], now[1] - x0[1]),
      now,
    };
  }, moveOrigin);
  report.moveDuringRecoveryAfter = moveAfter;
  report.shots.push(await snap(page, 'move-after-6-ticks'));

  // Lethal hit: force the isolated target to 1 hp, chase only if the move took us away.
  await page.evaluate((target) => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    s.cb.hp[target] = 1;
    s.cb.cd[h] = 0;
    g.queue({ type: 'order', order: 'attack', ids: [h], target });
  }, target);
  let death = null;
  for (let t = 0; t < 100; t++) {
    const st = await page.evaluate((target) => {
      const g = window.__game;
      const s = g.sim;
      g.step(1);
      return {
        tick: s.tick,
        targetHp: s.cb.hp[target],
        targetCorp: s.cb.corp[target],
        pose: { ...g.animation(target) },
        art: g.unitArt(target) ?? null,
        offset: null,
      };
    }, target);
    if (st.targetHp <= 0) { death = st; break; }
  }
  await frame(page);
  report.death = death ? { ...death, offset: await spriteOffset(page, target) } : null;
  report.shots.push(await snap(page, 'death'));

  await page.evaluate(() => window.__game.step(6));
  await frame(page);
  report.deathMid = await page.evaluate((target) => {
    const g = window.__game;
    const s = g.sim;
    return {
      tick: s.tick,
      targetCorp: s.cb.corp[target],
      pose: { ...g.animation(target) },
      art: g.unitArt(target) ?? null,
      screen: g.unitScreen(target),
    };
  }, target);
  report.shots.push(await snap(page, 'death-mid'));

  await page.evaluate(() => window.__game.step(10));
  await frame(page);
  report.corpse = await page.evaluate((target) => {
    const g = window.__game;
    const s = g.sim;
    return {
      tick: s.tick,
      targetCorp: s.cb.corp[target],
      pose: { ...g.animation(target) },
      art: g.unitArt(target) ?? null,
      screen: g.unitScreen(target),
    };
  }, target);
  report.shots.push(await snap(page, 'corpse'));

  // Simulate the Sim corpse timer reaching zero (the renderer must keep the body).
  // Step 1 also marks the paused frame dirty so the renderer actually redraws.
  await page.evaluate((target) => {
    const g = window.__game;
    g.sim.cb.corp[target] = 0;
    g.step(1);
  }, target);
  await frames(page, 2);
  report.corpseAfterExpiry = await page.evaluate((target) => {
    const g = window.__game;
    const s = g.sim;
    return {
      tick: s.tick,
      targetCorp: s.cb.corp[target],
      pose: { ...g.animation(target) },
      art: g.unitArt(target) ?? null,
      screen: g.unitScreen(target),
    };
  }, target);
  report.shots.push(await snap(page, 'corpse-after-corp-expiry'));
}

/** Reduced-motion check: no hit-stop freeze, no knockback displacement. */
async function runReducedScenario(browser, report) {
  const context = await browser.newContext({ viewport: VIEW, reducedMotion: 'reduce' });
  const page = await context.newPage();
  watch(page);
  await boot(page);
  const arena = await setupArena(page);
  await page.evaluate(() => {
    const g = window.__game;
    if (g.__probeHoldWrapped) return;
    const orig = g.step;
    g.step = (n = 1) => {
      const s = g.sim;
      const h = s.hero?.id ?? 0;
      const ids = [];
      for (let j = 0; j < s.count; j++) if (j !== h) ids.push(j);
      let last = 0;
      for (let k = 0; k < n; k++) {
        g.queue({ type: 'order', order: 'still', ids });
        last = orig.call(g, 1);
      }
      return last;
    };
    g.__probeHoldWrapped = true;
  });
  const target = arena.target;
  await page.evaluate((t) => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    s.cb.cd[h] = 0;
    g.queue({ type: 'order', order: 'attack', ids: [h], target: t });
  }, target);
  let impact = null;
  for (let t = 0; t < 40; t++) {
    const p = await page.evaluate(() => {
      const g = window.__game;
      g.step(1);
      return { ...g.animation(g.sim.hero.id) };
    });
    if (p.clip === 'attack' && p.age === 0) {
      await frame(page);
      impact = {
        pose: p,
        offset: await spriteOffset(page, target),
        hitStop: await hitStopInfo(page),
        targetPose: await page.evaluate((tt) => ({ ...window.__game.animation(tt) }), target),
      };
      break;
    }
  }
  report.reducedMotion = impact;
  report.shots.push(await snap(page, 'reduced-motion'));
  await context.close();
}

/** Short real-time video of windup -> impact -> recovery -> death, trimmed/compressed with ffmpeg. */
async function runVideo(browser, report) {
  const dir = await mkdtemp(join(tmpdir(), 'thornvael-smooth-video-'));
  const context = await browser.newContext({ viewport: VIEW, recordVideo: { dir, size: VIEW } });
  const page = await context.newPage();
  watch(page);
  await boot(page);
  const arena = await setupArena(page);
  await page.evaluate(() => {
    const g = window.__game;
    if (g.__probeHoldWrapped) return;
    const orig = g.step;
    g.step = (n = 1) => {
      const s = g.sim;
      const h = s.hero?.id ?? 0;
      const ids = [];
      for (let j = 0; j < s.count; j++) if (j !== h) ids.push(j);
      let last = 0;
      for (let k = 0; k < n; k++) {
        g.queue({ type: 'order', order: 'still', ids });
        last = orig.call(g, 1);
      }
      return last;
    };
    g.__probeHoldWrapped = true;
  });
  const target = arena.target;
  await page.evaluate((t) => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    s.cb.cd[h] = 0;
    g.queue({ type: 'order', order: 'attack', ids: [h], target: t });
  }, target);
  const wait = (ms) => page.waitForTimeout(ms);
  // First swing: impact -> recovery.
  for (let i = 0; i < 3; i++) { await page.evaluate(() => window.__game.step(1)); await wait(45); }
  // Wait for windup of the second swing, slow it slightly for the recording.
  for (let i = 0; i < 40; i++) {
    const p = await page.evaluate(() => {
      const g = window.__game;
      g.step(1);
      return { ...g.animation(g.sim.hero.id), targetHp: g.sim.cb.hp[g.sim.hero.id] };
    });
    if (p.attackPhase === 'windup') {
      await wait(160);
      await page.evaluate(() => window.__game.step(1));
      await wait(70);
      await page.evaluate(() => window.__game.step(1)); // second impact
      await wait(220);
      break;
    }
    await wait(28);
  }
  // Finish target + let the death pose and lingering corpse play on camera.
  await page.evaluate((t) => {
    const g = window.__game;
    const s = g.sim;
    const h = s.hero.id;
    s.cb.hp[t] = 1;
    s.cb.cd[h] = 0;
    g.queue({ type: 'order', order: 'attack', ids: [h], target: t });
  }, target);
  for (let i = 0; i < 80; i++) {
    const hp = await page.evaluate((t) => {
      const g = window.__game;
      g.step(1);
      return g.sim.cb.hp[t];
    }, target);
    await wait(22);
    if (hp <= 0) break;
  }
  await page.evaluate(() => window.__game.step(4));
  await wait(500);
  const rawPath = await page.video()?.path();
  await context.close();
  if (!rawPath) return;
  const out = join(SHOTS, `${PREFIX}.webm`);
  // Keep the last ~4 s (boot/loading is at the start) and keep the file below 3 MiB.
  try {
    execFileSync('ffmpeg', [
      '-y', '-sseof', '-4', '-i', rawPath, '-t', '4',
      '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40', '-deadline', 'good', '-cpu-used', '4',
      '-vf', 'scale=960:540:flags=lanczos', '-an', out,
    ], { stdio: 'pipe' });
    let size = (await stat(out)).size;
    if (size > 3 * 1024 * 1024) {
      execFileSync('ffmpeg', [
        '-y', '-i', out, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '48', '-deadline', 'good', '-cpu-used', '4',
        '-vf', 'scale=800:450:flags=lanczos', '-an', out,
      ], { stdio: 'pipe' });
      size = (await stat(out)).size;
    }
    report.video = { path: out, bytes: size, under3MiB: size <= 3 * 1024 * 1024 };
  } catch (e) {
    report.video = { path: out, error: String(e?.message ?? e), rawPath };
  }
  await rm(dir, { recursive: true, force: true }).catch(() => {});
}

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = {
  label: LABEL,
  prefix: PREFIX,
  url: URL_BASE,
  viewport: VIEW,
  startedAt: new Date().toISOString(),
  shots: [],
  errors,
};
try {
  const context = await browser.newContext({ viewport: VIEW });
  const page = await context.newPage();
  watch(page);
  await runCombatScenario(page, report);
  await context.close();
  if (flag('reduced')) await runReducedScenario(browser, report);
  if (flag('video')) await runVideo(browser, report);
} catch (e) {
  report.fatal = String(e?.stack ?? e);
} finally {
  await browser.close();
}
report.finishedAt = new Date().toISOString();
report.errors = errors;
const reportPath = join(DOCS, `combat-smooth-probe-${LABEL}.json`);
await writeFile(reportPath, JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  label: LABEL,
  reportPath,
  shots: report.shots,
  impact: report.impact && {
    tick: report.impact.tick,
    pose: report.impact.pose,
    targetHp: report.impact.targetHp,
    targetHpBefore: report.impact.targetHpBefore,
    offset: report.impact.offset,
    hitStop: report.impact.hitStop,
    targetArt: report.impact.targetArt && { requestedClip: report.impact.targetArt.requestedClip, resolvedClip: report.impact.targetArt.resolvedClip, frame: report.impact.targetArt.frame },
  },
  windup: report.windup && { tick: report.windup.tick, pose: report.windup.pose, art: report.windup.art && { frame: report.windup.art.frame, hero16: report.windup.art.hero16?.frame } },
  recovery: report.recovery && { tick: report.recovery.tick, pose: report.recovery.pose, art: report.recovery.art && { hero16: report.recovery.art.hero16?.frame } },
  moveStart: report.moveDuringRecoveryStart && { cd: report.moveDuringRecoveryStart.cd, moving: report.moveDuringRecoveryStart.moving, pose: report.moveDuringRecoveryStart.pose, movedTiles: report.moveDuringRecoveryStart.movedTiles },
  moveAfter: report.moveDuringRecoveryAfter && { cd: report.moveDuringRecoveryAfter.cd, moving: report.moveDuringRecoveryAfter.moving, pose: report.moveDuringRecoveryAfter.pose, movedTiles: report.moveDuringRecoveryAfter.movedTiles },
  death: report.death && { pose: report.death.pose, targetCorp: report.death.targetCorp },
  deathMid: report.deathMid && { pose: report.deathMid.pose, screen: report.deathMid.screen },
  corpse: report.corpse && { pose: report.corpse.pose, targetCorp: report.corpse.targetCorp, screen: report.corpse.screen },
  corpseAfterExpiry: report.corpseAfterExpiry && { pose: report.corpseAfterExpiry.pose, targetCorp: report.corpseAfterExpiry.targetCorp, screen: report.corpseAfterExpiry.screen, artVisible: report.corpseAfterExpiry.art?.visible },
  reducedMotion: report.reducedMotion,
  video: report.video,
  errors: report.errors,
  fatal: report.fatal,
}, null, 2));
if (report.fatal) process.exitCode = 1;
