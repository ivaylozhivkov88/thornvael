/**
 * Slice C (paket 6 bosses) live probe.
 * Opens real maps on a production preview build, finds a live paket-6 boss unit, teleports
 * the hero next to it (debug bridge), verifies the BossAnimSprite upgrade, theme + roar
 * requests/audio state, real click combat, phase-2 switch and the death frame.
 *
 * Run: node tools/paket6c-live.mjs --url=http://127.0.0.1:5266/thornvael/ --out=.planning/paket6c-live --shots=docs/screenshots
 */
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = arg('url', 'http://127.0.0.1:5266/thornvael/');
const outDir = arg('out', '.planning/paket6c-live');
const shotsDir = arg('shots', 'docs/screenshots');
mkdirSync(outDir, { recursive: true });
if (shotsDir) mkdirSync(shotsDir, { recursive: true });

const findChromium = () => {
  if (process.env.PW_CHROMIUM) return process.env.PW_CHROMIUM;
  const home = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright');
  if (!existsSync(home)) return undefined;
  for (const dir of readdirSync(home).filter((n) => /^chromium-\d+$/.test(n)).sort().reverse()) {
    const exe = join(home, dir, 'chrome-win64', 'chrome.exe');
    if (existsSync(exe)) return exe;
  }
  return undefined;
};

const exe = findChromium();
const browser = await chromium.launch({
  headless: true,
  ...(exe ? { executablePath: exe } : {}),
  args: [
    ...(exe && exe.endsWith('chrome.exe') ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : []),
    '--autoplay-policy=no-user-gesture-required',
  ],
});
const report = { startedAt: new Date().toISOString(), bosses: {}, menu: {}, audioRequests: [], errors: [] };

async function makePage() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
  const page = await ctx.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', (e) => pageErrors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  page.on('response', (res) => {
    const url = res.url();
    if (url.includes('/audio/boss-themes/') || url.includes('/audio/boss-roars-sfx/') || /music_boss_/.test(url)) {
      report.audioRequests.push({ url: url.replace(base, ''), status: res.status() });
    }
  });
  return { ctx, page, pageErrors, consoleErrors };
}

const clearPopups = async (page) => {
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
      await page.waitForTimeout(160);
      continue;
    }
    const open = await page.evaluate(() => Boolean(window.__game?.mission?.isDialogueOpen?.()));
    if (open) {
      await page.evaluate(() => window.__game.mission.advanceDialogue?.()).catch(() => {});
      await page.waitForTimeout(140);
      continue;
    }
    const panel = page.locator('#panel:visible');
    if (await panel.count().catch(() => 0)) {
      const choice = page.locator('#panel:visible #panel-choices button:visible').first();
      if (await choice.count().catch(() => 0)) await choice.click({ timeout: 1200 }).catch(() => {});
      else await page.locator('#panel:visible #panel-close:visible').first().click({ timeout: 1200 }).catch(() => {});
      await page.waitForTimeout(120);
      continue;
    }
    break;
  }
};

const shot = async (page, name) => {
  if (!shotsDir) return;
  await page.screenshot({ path: join(shotsDir, name) });
};

async function runBoss({ tag, mission, family, slug, shotPrefix }) {
  const { ctx, page, pageErrors, consoleErrors } = await makePage();
  const r = { tag, mission, family, slug, shots: [], errors: [] };
  try {
    const url = `${base}?mission=${mission}&hero=warrior,m,medium&playtest=1`;
    r.url = url;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 180000 });
    await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 180000 });
    for (let i = 0; i < 60; i++) {
      await clearPopups(page);
      const ready = await page.evaluate(() => Boolean(window.__game?.sim?.hero));
      if (ready) break;
      await page.waitForTimeout(250);
    }
    await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 30000 });
    await page.waitForFunction(() => (window.__game?.sim?.tick ?? 0) >= 1, null, { timeout: 30000 });
    await page.waitForTimeout(400);
    // Real pointer gesture unlocks the AudioContext (music streaming needs it).
    await page.mouse.click(640, 420);
    await page.waitForTimeout(250);
    await clearPopups(page);

    // Pause for deterministic stepping.
    await page.locator('#btn-controls').click({ timeout: 5000 }).catch(() => {});
    await page.keyboard.press('Pause');
    await page.waitForTimeout(200);
    r.paused = await page.evaluate(() => window.__game.paused());
    if (!r.paused) {
      await page.mouse.click(640, 360);
      await page.keyboard.press('Pause');
      await page.waitForTimeout(200);
      r.paused = await page.evaluate(() => window.__game.paused());
    }

    // Find the live boss unit and place the hero next to it (debug teleport, real orders after).
    r.setup = await page.evaluate((fam) => {
      const g = window.__game;
      const sim = g.sim;
      let bossId = -1;
      for (let i = 0; i < sim.count; i++) {
        if (sim.team[i] !== 0 && sim.cb.hp[i] > 0 && sim.cb.family[i] === fam) { bossId = i; break; }
      }
      if (bossId < 0) return { bossId: -1 };
      const [bx, by] = g.posTiles(bossId);
      const map = sim.map;
      const mw = map.w;
      const blocked = (tx, ty) => {
        if (tx < 1 || ty < 1 || tx >= map.w - 1 || ty >= map.h - 1) return true;
        const t = map.terrain[ty * mw + tx];
        return map.blocked && map.blocked[ty * mw + tx] ? true : t === 1 || t === 2 || t === 7 || t === 8;
      };
      let spot = null;
      outer: for (const rad of [2, 3, 4, 5]) {
        for (const [dx, dy] of [[-rad, 0], [rad, 0], [0, -rad], [0, rad], [-rad, -1], [rad, 1], [-rad, 1], [rad, -1]]) {
          const tx = Math.round(bx) + dx;
          const ty = Math.round(by) + dy;
          if (!blocked(tx, ty)) { spot = [tx, ty]; break outer; }
        }
      }
      if (!spot) spot = [Math.round(bx) + 2, Math.round(by)];
      sim.place(0, spot[0], spot[1]);
      try { sim.explored?.fill(1); sim.visible?.fill(1); } catch {}
      sim.cb.hpMax[0] = Math.max(sim.cb.hpMax[0], 3000);
      sim.cb.hp[0] = sim.cb.hpMax[0];
      // Clean verification shot: remove bystander mobs within 10 tiles of the boss, keep the boss itself.
      for (let i = 1; i < sim.count; i++) {
        if (i === bossId || sim.team[i] === 0 || sim.cb.hp[i] <= 0) continue;
        const dx = sim.x[i] / 256 - bx;
        const dy = sim.y[i] / 256 - by;
        if (Math.hypot(dx, dy) < 10) { sim.cb.hp[i] = 0; sim.cb.corp[i] = 0; }
      }
      g.setCameraFollow(false);
      g.centerOn((bx + spot[0]) / 2, (by + spot[1]) / 2);
      return {
        bossId, bossFamily: sim.cb.family[bossId], bossHp: sim.cb.hp[bossId], bossHpMax: sim.cb.hpMax[bossId],
        bossTile: [+bx.toFixed(2), +by.toFixed(2)], heroSpot: spot,
      };
    }, family);
    if (r.setup.bossId < 0) throw new Error(`boss family ${family} not found on ${mission}`);
    const bossId = r.setup.bossId;

    const safeStep = (n = 1) => page.evaluate((k) => {
      const g = window.__game;
      const s = g.sim;
      if (s.cb.hp[0] > 0) s.cb.hp[0] = s.cb.hpMax[0];
      const t = g.step(k);
      if (s.cb.hp[0] > 0) s.cb.hp[0] = s.cb.hpMax[0];
      return t;
    }, n);

    // Real hero selection click + a few steps so the camera settles and the boss art loads.
    await safeStep(4);
    await page.waitForTimeout(300);
    const heroPoint = await page.evaluate(() => window.__game.unitScreen(0));
    if (heroPoint) await page.mouse.click(heroPoint[0], heroPoint[1]);
    await safeStep(4);
    await page.waitForTimeout(300);
    await page.waitForFunction(() => !document.querySelector('#mission-dispatch .mission-dispatch-card'), null, { timeout: 22000 }).catch(() => {});

    // Wait for the paket-6 boss atlas to load and upgrade the sprite.
    let art = null;
    for (let n = 0; n < 80; n++) {
      art = await page.evaluate((id) => window.__game.unitArt(id), bossId);
      if (art?.kind === 'paket6-boss') break;
      await safeStep(1);
      await page.waitForTimeout(220);
    }
    if (art?.kind !== 'paket6-boss') throw new Error(`boss sprite did not upgrade to paket6-boss (got ${JSON.stringify(art)})`);

    const recenter = () => page.evaluate((id) => {
      const g = window.__game;
      const [hx, hy] = g.posTiles(0);
      const [bx, by] = g.posTiles(id);
      g.centerOn((hx + bx) / 2, (hy + by) / 2);
    }, bossId);

    const snapBoss = (id) => page.evaluate((uid) => ({
      tick: window.__game.sim.tick,
      art: window.__game.unitArt(uid),
      audio: window.__game.audioDebug(),
      presentation: window.__game.bossPresentation(),
      heroScreen: window.__game.unitScreen(0),
      bossScreen: window.__game.unitScreen(uid),
      heroHp: window.__game.sim.cb.hp[0],
      bossHp: window.__game.sim.cb.hp[uid],
      bossHpMax: window.__game.sim.cb.hpMax[uid],
      corp: window.__game.sim.cb.corp[uid],
    }), id);

    const photo = async (name) => {
      await page.waitForTimeout(160);
      await shot(page, name);
      r.shots.push(name);
    };

    // Wait for the zone banner to clear, then for updateMusic (500 ms tick) to detect the boss.
    await page.waitForTimeout(4200);
    for (let n = 0; n < 30; n++) {
      r.intro = await snapBoss(bossId);
      if (r.intro.audio?.track === `music_boss_${slug}` &&
          r.intro.audio?.lastBossRoar?.cue === `boss_roar_${slug}` &&
          r.intro.presentation?.phase === 1) break;
      await page.waitForTimeout(300);
    }
    await recenter();
    await page.waitForTimeout(250);
    r.intro = await snapBoss(bossId);
    await photo(`${shotPrefix}-roar.png`);

    // Let the roar window expire (24 ticks) and capture the idle pose beside the hero.
    await safeStep(26);
    await page.waitForTimeout(450);
    r.idle = await snapBoss(bossId);
    await photo(`${shotPrefix}.png`);

    // Real left click on the boss = attack order; step until both sides animate.
    const bossPoint = await page.evaluate((id) => window.__game.unitScreen(id), bossId);
    if (bossPoint) await page.mouse.click(bossPoint[0], bossPoint[1]);
    await page.waitForTimeout(100);
    let fight = null;
    for (let n = 0; n < 200; n++) {
      if (n % 16 === 0) await recenter();
      await safeStep(1);
      const st = await snapBoss(bossId);
      st.hero = await page.evaluate(() => window.__game.animation(0));
      const onScreen = st.bossScreen && st.bossScreen[0] > 40 && st.bossScreen[0] < 1240 && st.bossScreen[1] > 60 && st.bossScreen[1] < 700;
      if (!onScreen) { await recenter(); await page.waitForTimeout(50); continue; }
      if (st.hero?.clip === 'attack' && st.bossHp > 0 && st.art) {
        if (st.art.resolvedClip === 'attack' || n >= 45) {
          fight = st;
          await recenter();
          await photo(`${shotPrefix}-fight.png`);
          break;
        }
      }
    }
    r.fight = fight;
    if (!fight) r.fightNote = 'no attack frame captured in 200 steps';

    // Phase 2: drop the boss under 50% HP, wait for updateMusic to switch the phase, then
    // step past the roar window until the phase-2 pose is on screen.
    await page.evaluate((id) => {
      const g = window.__game;
      const sim = g.sim;
      sim.cb.hp[0] = sim.cb.hpMax[0];
      sim.cb.hp[id] = Math.max(1, Math.floor(sim.cb.hpMax[id] * 0.42));
    }, bossId);
    await safeStep(1);
    for (let n = 0; n < 24; n++) {
      await recenter();
      await page.waitForTimeout(250);
      r.phase2Trigger = await snapBoss(bossId);
      if (r.phase2Trigger.presentation?.phase === 2 &&
          r.phase2Trigger.audio?.lastBossRoar?.cue === `boss_roar_${slug}`) break;
      await safeStep(1);
    }
    await safeStep(26);
    let phase2Pose = null;
    for (let n = 0; n < 80; n++) {
      if (n % 12 === 0) await recenter();
      phase2Pose = await snapBoss(bossId);
      if (phase2Pose.art?.resolvedClip === 'phase2') break;
      await safeStep(1);
      await page.waitForTimeout(50);
    }
    await recenter();
    await page.waitForTimeout(300);
    r.phase2 = await snapBoss(bossId);
    await photo(`${shotPrefix}-phase2.png`);

    // Death: drop the boss to 0 HP (with a corpse timer so the held death frame can render).
    await recenter();
    await page.evaluate((id) => {
      const g = window.__game;
      const sim = g.sim;
      sim.cb.hp[0] = sim.cb.hpMax[0];
      sim.cb.hp[id] = 0;
      sim.cb.corp[id] = 400;
    }, bossId);
    await safeStep(1);
    await page.waitForTimeout(350);
    await recenter();
    await page.waitForTimeout(150);
    r.death = await snapBoss(bossId);
    await photo(`${shotPrefix}-death.png`);

    r.ok = pageErrors.length === 0 && consoleErrors.length === 0 &&
      r.intro?.audio?.track === `music_boss_${slug}` &&
      r.idle?.audio?.track === `music_boss_${slug}` &&
      r.intro?.audio?.lastBossRoar?.cue === `boss_roar_${slug}` &&
      r.intro?.audio?.playbackRate === 0.8 &&
      r.idle?.audio?.playbackRate === 0.8 &&
      r.intro?.art?.resolvedClip === 'roar' &&
      !!r.fight &&
      r.phase2Trigger?.presentation?.phase === 2 &&
      r.phase2Trigger?.audio?.track === `music_boss_${slug}` &&
      r.phase2Trigger?.audio?.playbackRate === 0.8 &&
      r.phase2?.presentation?.phase === 2 &&
      r.phase2?.art?.resolvedClip === 'phase2' &&
      r.death?.art?.resolvedClip === 'die';
  } catch (err) {
    r.failure = String(err?.stack ?? err);
    r.ok = false;
  }
  r.errors = { pageErrors, consoleErrors };
  report.bosses[tag] = r;
  await page.screenshot({ path: join(outDir, `failure-${tag}.png`) }).catch(() => {});
  await ctx.close();
}

async function runMenu() {
  const { ctx, page, pageErrors, consoleErrors } = await makePage();
  const r = { errors: [] };
  try {
    await page.goto(`${base}?menu=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForTimeout(2500);
    // Unlock music with a real gesture (pointerdown/click on the page).
    await page.mouse.click(640, 360);
    await page.waitForTimeout(3000);
    const btn = page.locator('#sh-music-btn');
    r.title = await page.title();
    r.musicBtn = await btn.textContent().catch(() => null);
    r.menuAudioRequests = report.audioRequests.filter((q) => q.url.includes('boss-themes'));
    r.ok = pageErrors.length === 0 && consoleErrors.length === 0 &&
      report.audioRequests.some((q) => q.url.includes('boss-themes/music_boss_high-tide-oracle.mp3'));
    // Clean title-screen shot: reload and unlock with a corner gesture so no menu button opens a panel.
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForTimeout(2600);
    await page.mouse.click(24, 702);
    await page.waitForTimeout(1200);
    await shot(page, 'paket6-c-main-menu-oracle.png');
    r.shots = ['paket6-c-main-menu-oracle.png'];
  } catch (err) {
    r.failure = String(err?.stack ?? err);
    r.ok = false;
  }
  r.errors = { pageErrors, consoleErrors };
  report.menu = r;
  await ctx.close();
}

const menuOnly = process.argv.includes('--menu-only');
try {
  if (!menuOnly) {
    await runBoss({
      tag: 'krag',
      mission: 'act1-world',
      family: 'krag-ironhide',
      slug: 'krag-ironhide',
      shotPrefix: 'paket6-c-boss-krag-ironhide',
    });
    await runBoss({
      tag: 'malakor',
      mission: 'map4-obsidian-caldera',
      family: 'dreadlord-malakor',
      slug: 'malakor',
      shotPrefix: 'paket6-c-boss-malakor',
    });
  }
  await runMenu();
  report.errors = {
    pageErrors: [...Object.values(report.bosses).flatMap((b) => b.errors?.pageErrors ?? []), ...(report.menu.errors?.pageErrors ?? [])],
    consoleErrors: [...Object.values(report.bosses).flatMap((b) => b.errors?.consoleErrors ?? []), ...(report.menu.errors?.consoleErrors ?? [])],
  };
  report.audioRequests = [...new Map(report.audioRequests.map((q) => [`${q.url}|${q.status}`, q])).values()];
  report.ok = Object.values(report.bosses).every((b) => b.ok) && report.menu.ok &&
    report.errors.pageErrors.length === 0 && report.errors.consoleErrors.length === 0;
} catch (err) {
  report.failure = String(err?.stack ?? err);
  report.ok = false;
} finally {
  await browser.close();
}
writeFileSync(join(outDir, 'live.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  ok: report.ok,
  bosses: Object.fromEntries(Object.entries(report.bosses).map(([k, v]) => [k, {
    ok: v.ok, failure: v.failure, paused: v.paused, setup: v.setup,
    intro: v.intro && { track: v.intro.audio?.track, rate: v.intro.audio?.playbackRate, roar: v.intro.audio?.lastBossRoar, art: { kind: v.intro.art?.kind, boss: v.intro.art?.boss, frame: v.intro.art?.frame, resolvedClip: v.intro.art?.resolvedClip, scale: v.intro.art?.baseScale } },
    idle: v.idle && { track: v.idle.audio?.track, art: { frame: v.idle.art?.frame, resolvedClip: v.idle.art?.resolvedClip } },
    fight: v.fight && { tick: v.fight.tick, hero: v.fight.hero?.clip, boss: { clip: v.fight.art?.resolvedClip, frame: v.fight.art?.frame }, heroHp: v.fight.heroHp, bossHp: v.fight.bossHp },
    phase2Trigger: v.phase2Trigger && { track: v.phase2Trigger.audio?.track, roar: v.phase2Trigger.audio?.lastBossRoar, phase: v.phase2Trigger.presentation?.phase, clip: v.phase2Trigger.art?.resolvedClip },
    phase2: v.phase2 && { phase: v.phase2.presentation?.phase, clip: v.phase2.art?.resolvedClip, frame: v.phase2.art?.frame },
    death: v.death && { clip: v.death.art?.resolvedClip, frame: v.death.art?.frame, track: v.death.audio?.track },
    shots: v.shots, errors: v.errors,
  }])),
  menu: { ok: report.menu.ok, failure: report.menu.failure, musicBtn: report.menu.musicBtn, reqs: report.menu.menuAudioRequests, errors: report.menu.errors },
  audioRequests: report.audioRequests,
  errors: report.errors,
  failure: report.failure,
}, null, 2));
process.exit(report.ok ? 0 : 1);



