/**
 * Q10 P0 live probe: hero stops at the m01-granary wall toward Thornmaw the Ironroot
 * (objective 315m) and the journal's Navigate button does not move the hero.
 *
 * Opens the stitched Act I world on a fresh campaign with the hero placed on the
 * granary south wall tile (607, 171), marks the earlier m01 zones cleared (their
 * authored objectives are met) so the journal's next task is "Slay Thornmaw the
 * Ironroot" at (607, 486), then presses the journal Navigate button and watches the
 * hero. Run against the pre-fix build with --mode=before (expected: no movement)
 * and against the fixed build with --mode=after (expected: granary door -> m01-bluff
 * arrival -> Thornmaw).
 */
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const mode = arg('mode', 'after');
const url = arg('url', mode === 'before' ? 'http://127.0.0.1:5261/thornvael/' : 'http://127.0.0.1:5262/thornvael/');
const outDir = arg('out', `.planning/q10p0-live/${mode}`);
const shotsDir = arg('shots', '');
mkdirSync(outDir, { recursive: true });
if (shotsDir) mkdirSync(shotsDir, { recursive: true });

const findChromium = () => {
  if (process.env.Q10P0_CHROMIUM) return process.env.Q10P0_CHROMIUM;
  const base = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright');
  if (!existsSync(base)) return undefined;
  for (const dir of readdirSync(base).filter((n) => n.startsWith('chromium_headless_shell-')).sort().reverse()) {
    const exe = join(base, dir, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
    if (existsSync(exe)) return exe;
  }
  return undefined;
};

const THORNMAW = { x: 607, y: 486 };
const zoneOf = (x, y) => {
  if (x >= 597 && x < 844 && y >= 0 && y < 172) return 'm01-granary';
  if (x >= 587 && x < 844 && y >= 397 && y < 544) return 'm01-bluff';
  if (x >= 66 && x < 223 && y >= 0 && y < 142) return 'm01-outskirts';
  if (x >= 233 && x < 450 && y >= 0 && y < 267) return 'm01-willows';
  if (x >= 460 && x < 587 && y >= 0 && y < 387) return 'm01-ford';
  if (x >= 360 && x < 577 && y >= 397 && y < 524) return 'm01-warcamp';
  if (x >= 0 && x < 56 && y >= 0 && y < 44) return 'town';
  return 'road-or-unzoned';
};

const report = { mode, url, startedAt: new Date().toISOString(), shots: [], errors: [] };
const browser = await chromium.launch({ headless: true, ...(findChromium() ? { executablePath: findChromium() } : {}) });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const pageErrors = [];
const consoleErrors = [];
page.on('pageerror', (e) => pageErrors.push(String(e)));
page.on('console', (m) => {
  if (m.type() === 'error') consoleErrors.push(m.text());
});

const clearPopups = async () => {
  for (let i = 0; i < 8; i++) {
    const open = await page.evaluate(() => Boolean(window.__game?.mission?.isDialogueOpen?.()));
    if (open) {
      const choice = page.locator('.optional-choice-btn:visible').first();
      if (await choice.count().catch(() => 0)) await choice.click({ timeout: 1500 }).catch(() => {});
      else {
        await page.evaluate(() => window.__game.mission.advanceDialogue());
        await page.waitForTimeout(40);
        await page.evaluate(() => window.__game.mission?.advanceDialogue?.());
      }
      await page.waitForTimeout(140);
      continue;
    }
    const panel = page.locator('#panel:visible');
    if (await panel.count().catch(() => 0)) {
      const choice = page.locator('#panel:visible #panel-choices button:visible').first();
      if (await choice.count().catch(() => 0)) await choice.click({ timeout: 1500 }).catch(() => {});
      else await page.locator('#panel:visible #panel-close:visible').first().click({ timeout: 1500 }).catch(() => {});
      await page.waitForTimeout(140);
      continue;
    }
    break;
  }
};

const readState = () =>
  page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    const [x, y] = g.posTiles(0);
    const trackerRows = [...document.querySelectorAll('#objectives .tracker-obj-row')].map((e) =>
      (e.textContent || '').replace(/\s+/g, ' ').trim(),
    );
    return {
      x: +x.toFixed(2),
      y: +y.toFixed(2),
      tick: sim.tick,
      hp: Math.round(sim.cb.hp[0]),
      hpMax: Math.round(sim.cb.hpMax[0]),
      gold: sim.cb.gold[0],
      level: sim.hero.level,
      trackerTitle: (document.querySelector('#objectives .tracker-title-text')?.textContent || '').replace(/\s+/g, ' ').trim(),
      trackerRows,
      compass: (document.querySelector('#quest-compass:not([hidden]) .qc-label')?.textContent || '').replace(/\s+/g, ' ').trim() || null,
      toast: (document.getElementById('toast')?.textContent || '').replace(/\s+/g, ' ').trim(),
      questJournalOpen: !document.getElementById('quest-journal')?.hidden,
    };
  });

const shot = async (name) => {
  if (!shotsDir) return;
  const path = join(shotsDir, name);
  await page.screenshot({ path });
  report.shots.push(name);
};

try {
  const target = `${url}?mission=act1-world&campaign=m01-blood-at-the-ford&spawnX=607&spawnY=171&hero=warrior,m,medium&playtest=1`;
  await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 180000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 180000 });
  // The campaign briefing is modal: the hero is created when it closes.
  for (let i = 0; i < 40; i++) {
    await clearPopups();
    const ready = await page.evaluate(() => Boolean(window.__game?.sim?.hero));
    if (ready) break;
    await page.waitForTimeout(250);
  }
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 20000 });
  await page.waitForFunction(() => (window.__game?.sim?.tick ?? 0) >= 1, null, { timeout: 30000 });
  await clearPopups();

  // Put the fresh hero into the Q10A situation: the four earlier m01 zones are done (their
  // authored objectives met) so the journal asks for Thornmaw the Ironroot; hero on the
  // granary south wall tile (607, 171) = 315m from Thornmaw at (607, 486).
  report.setup = await page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    const findItem = (name) => {
      for (let id = 0; id < 600; id++) {
        try {
          if (sim.getItemDef(id)?.name === name) return id;
        } catch {}
      }
      return -1;
    };
    const give = (name) => {
      const id = findItem(name);
      if (id >= 0 && !sim.hero.inv.some((s) => s.item === id)) sim.hero.inv.push({ item: id, n: 1 });
      return { name, id };
    };
    const killed = [];
    for (const unit of [36, 72]) {
      killed.push({ unit, was: sim.cb.hp[unit] });
      sim.cb.hp[unit] = 0;
    }
    const items = ['Ford Ledger', 'Drowned Reliquary', 'River Seal', 'Granary Strongbox'].map(give);
    // Q10A was level 4; a level-1 hero is kept alive for the arrival screenshot with
    // the same movement and navigation logic.
    sim.cb.hpMax[0] = Math.max(sim.cb.hpMax[0], 400);
    sim.cb.hp[0] = sim.cb.hpMax[0];
    sim.cb.gold[0] = 1008;
    sim.place(0, 607, 171);
    g.centerOn?.(607.5, 171.5);
    return { killed, items, hpMax: sim.cb.hpMax[0], gold: sim.cb.gold[0] };
  });

  await page.waitForFunction(
    () => /Thornmaw the Ironroot/.test(document.querySelector('#objectives .tracker-title-text')?.textContent || ''),
    null,
    { timeout: 20000 },
  );
  const collapsed = page.locator('#objectives .tracker-collapsed-row');
  if (await collapsed.count()) await collapsed.click();
  await page.waitForFunction(() => document.querySelectorAll('#objectives .tracker-obj-row').length > 0, null, {
    timeout: 10000,
  });
  await page.waitForFunction(
    () => /Thornmaw/.test(document.querySelector('#quest-compass:not([hidden]) .qc-label')?.textContent || ''),
    null,
    { timeout: 15000 },
  ).catch(() => {});
  await clearPopups();
  await page.evaluate(() => {
    const sim = window.__game.sim;
    sim.cb.gold[0] = 1008;
  });
  await page.waitForTimeout(400);

  report.before = await readState();
  report.before.zone = zoneOf(report.before.x, report.before.y);
  // The hero stands at the wall before Navigate: this is the Q10A screenshot state.
  await shot(mode === 'before' ? 'q10p0-before-blocked.png' : 'q10p0-after-start.png');

  // Press the journal's Navigate button exactly as Q10A did.
  await page.locator('#btn-quests').click();
  await page.waitForFunction(() => !document.getElementById('quest-journal')?.hidden, null, { timeout: 10000 });
  const row = page.locator('#quest-journal .dossier-obj-row', { hasText: 'Thornmaw the Ironroot' }).first();
  report.journalRow = {
    text: (await row.innerText()).replace(/\s+/g, ' ').trim(),
    navigateButtons: await row.locator('.dossier-nav-btn').count(),
  };
  if (report.journalRow.navigateButtons < 1) throw new Error('Journal Navigate button not found');
  await row.locator('.dossier-nav-btn').click();
  await page.waitForTimeout(1000);
  report.afterNavigateClick = await readState();

  if (mode === 'before') {
    await page.waitForTimeout(2000);
    await clearPopups();
    report.afterWait = await readState();
    report.afterWait.zone = zoneOf(report.afterWait.x, report.afterWait.y);
    report.movedTiles = +Math.hypot(report.afterWait.x - report.before.x, report.afterWait.y - report.before.y).toFixed(3);
    // Second Navigate entry point: the expanded HUD tracker row.
    const trackerRow = page.locator('#objectives .tracker-obj-row.navigable').first();
    if (await trackerRow.count()) {
      await trackerRow.click();
      await page.waitForTimeout(1500);
      report.afterTrackerClick = await readState();
      report.movedAfterTracker = +Math.hypot(
        report.afterTrackerClick.x - report.before.x,
        report.afterTrackerClick.y - report.before.y,
      ).toFixed(3);
    }
    report.ok = report.movedTiles < 1 && pageErrors.length === 0 && consoleErrors.length === 0;
  } else {
    const started = Date.now();
    const samples = [];
    let arrivedBluffShot = false;
    let lastSampleAt = 0;
    while (Date.now() - started < 180000) {
      await page.waitForTimeout(350);
      await clearPopups();
      const s = await readState();
      s.zone = zoneOf(s.x, s.y);
      const dist = Math.hypot(s.x - THORNMAW.x, s.y - THORNMAW.y);
      if (Date.now() - lastSampleAt >= 1500 || dist < 6) {
        lastSampleAt = Date.now();
        samples.push({ tMs: Date.now() - started, x: s.x, y: s.y, zone: s.zone, dist: +dist.toFixed(1), hp: s.hp });
      }
      if (!report.enteredBluffAt && s.zone === 'm01-bluff') {
        report.enteredBluffAt = { tMs: Date.now() - started, x: s.x, y: s.y };
        await page.waitForTimeout(250);
        await clearPopups();
        await shot('q10p0-route-bluff-arrival.png');
        arrivedBluffShot = true;
      }
      if (dist < 2.5) {
        report.reachedThornmawAt = { tMs: Date.now() - started, x: s.x, y: s.y, dist: +dist.toFixed(2) };
        await clearPopups();
        await page.waitForTimeout(250);
        break;
      }
      if (s.hp <= 0) {
        report.diedAt = { tMs: Date.now() - started, x: s.x, y: s.y };
        break;
      }
    }
    report.samples = samples;
    report.elapsedMs = Date.now() - started;
    report.after = await readState();
    report.after.zone = zoneOf(report.after.x, report.after.y);
    await shot('q10p0-thornmaw-reached.png');
    const atBluffDoor =
      Boolean(report.enteredBluffAt) &&
      Math.hypot(report.enteredBluffAt.x - 720, report.enteredBluffAt.y - 397) < 25;
    report.ok =
      Boolean(report.reachedThornmawAt) &&
      arrivedBluffShot &&
      atBluffDoor &&
      pageErrors.length === 0 &&
      consoleErrors.length === 0;
  }
} catch (err) {
  report.failure = String(err?.stack ?? err);
  report.ok = false;
  try {
    report.failureState = await readState();
  } catch {}
} finally {
  report.pageErrors = pageErrors;
  report.consoleErrors = consoleErrors;
  report.finishedAt = new Date().toISOString();
  await browser.close();
}

writeFileSync(join(outDir, `${mode}-report.json`), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
process.exit(report.ok ? 0 : 1);
