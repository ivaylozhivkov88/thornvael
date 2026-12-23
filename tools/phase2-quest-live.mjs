/**
 * Phase 2 live proof: quest Accept / Decline / Complete from town NPCs.
 *
 * Drives the real production build in full Chrome (1280x720, headless) through the
 * player path: shell hero creation -> waypoint travel to Thornwick -> Vane offer ->
 * Decline (journal stays empty) -> Accept -> quest journal -> carry the escort into
 * the Outskirts and back -> Complete -> reward toast -> journal Completed ->
 * Brother Aldous offer/Accept (sq62).
 *
 * Usage:
 *   SITE_BASE=/ npm run build
 *   node tools/phase2-quest-live.mjs --port 5284 --base / --shots docs/screenshots
 */
import { preview } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const outDir = opt('out', 'dist');
const port = Number(opt('port', '5284'));
const basePath = opt('base', '/');
const shotsDir = opt('shots', 'docs/screenshots');
const reportPath = opt('report', '');
const base = `http://127.0.0.1:${port}${basePath.endsWith('/') ? basePath : `${basePath}/`}`;
mkdirSync(shotsDir, { recursive: true });

let server = null;
let browser = null;
const result = { base, steps: [], checks: {}, errors: [] };
const log = (...a) => {
  const line = a.join(' ');
  console.log(line);
  result.steps.push(line);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function tap(loc) {
  try {
    await loc.click({ force: true, timeout: 15000 });
  } catch {
    await loc.evaluate((el) => el.click());
  }
}

async function finishDialogues(page, limit = 80) {
  const dialogue = page.locator('#gothic-dialogue');
  for (let i = 0; i < limit; i++) {
    if (!(await dialogue.isVisible().catch(() => false))) return;
    const btn = dialogue.locator('.gothic-continue-btn, .optional-choice-btn, .commander-choice-btn').first();
    if (await btn.isVisible().catch(() => false)) await btn.evaluate((el) => el.click()).catch(() => {});
    else await page.keyboard.press('Space').catch(() => {});
    await sleep(170);
  }
}

async function waitGame(page) {
  await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 240000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
  await finishDialogues(page);
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 60000 });
  await sleep(900);
}

async function gameState(page) {
  return page.evaluate(() => {
    const g = window.__game;
    const p = (id) => document.getElementById(id);
    return {
      url: location.href,
      pos: g?.sim?.hero ? [Number((g.sim.x[0] / 256).toFixed(2)), Number((g.sim.y[0] / 256).toFixed(2))] : null,
      paused: g?.paused?.(),
      gold: g?.sim?.cb?.gold?.[0] ?? null,
      xp: g?.sim?.hero?.xp ?? null,
      level: g?.sim?.hero?.level ?? null,
      inv: (g?.sim?.hero?.inv ?? [])
        .filter((s) => s.item >= 0 && s.n > 0)
        .map((s) => `${s.item}x${s.n}`),
      panel: {
        hidden: p('panel')?.hidden,
        title: p('panel-title')?.textContent ?? '',
        body: p('panel-body')?.textContent ?? '',
        choices: [...document.querySelectorAll('#panel-choices button')].map((b) => ({
          text: b.textContent.trim(),
          testid: b.dataset?.testid ?? null,
        })),
      },
      toast: { hidden: p('toast')?.hidden, text: p('toast')?.textContent?.trim() ?? '' },
      dropLog: [...document.querySelectorAll('#drop-log .drop-log__row')]
        .slice(-3)
        .map((e) => e.textContent.trim())
        .join(' | '),
      zone: p('zone-banner')?.textContent?.trim().slice(0, 60) ?? '',
    };
  });
}

async function journalText(page) {
  return page.evaluate(() => {
    const el = document.getElementById('quest-journal');
    return { hidden: el?.hidden ?? true, text: (el?.innerText ?? '').replace(/\s+/g, ' ') };
  });
}

async function npcScreen(page, npcId) {
  return page.evaluate((id) => {
    const g = window.__game;
    const n = g.sim.towns[0].def.npcs.find((x) => x.id === id);
    return n ? g.tile(n.x + 0.5, n.y + 0.5) : null;
  }, npcId);
}

async function clickCanvas(page, pt) {
  await page.mouse.move(pt[0], pt[1]);
  await page.mouse.down();
  await sleep(35);
  await page.mouse.up();
}

async function waitPanel(page, testid = null, timeoutMs = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    const open = await page.evaluate(
      (id) => !document.getElementById('panel').hidden && (!id || Boolean(document.querySelector(`[data-testid="${id}"]`))),
      testid,
    );
    if (open) {
      await sleep(220);
      return true;
    }
    await sleep(150);
  }
  return false;
}

/** Click a person in town through the canvas; walks there when out of reach. */
async function talkTo(page, npcId, expectTestId) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const pt = await npcScreen(page, npcId);
    if (!pt) return false;
    await clickCanvas(page, pt);
    if (await waitPanel(page, expectTestId, attempt === 0 ? 22000 : 2500)) return true;
    // A road event or tip may sit over the walk: close panels and keep going.
    const st = await gameState(page);
    if (!st.panel.hidden) await page.locator('#panel-close').click({ force: true }).catch(() => {});
    await sleep(400);
  }
  return false;
}

async function shot(page, name) {
  const path = join(shotsDir, name);
  for (let i = 0; i < 3; i++) {
    try {
      await page.screenshot({ path, timeout: 20000 });
      return path;
    } catch {
      await sleep(500);
    }
  }
  result.errors.push(`screenshot failed: ${name}`);
  return null;
}

/** Screenshot while the given toast text is on screen (fps warnings can overwrite it). */
async function shotWithToast(page, name, needle) {
  for (let i = 0; i < 25; i++) {
    const t = (await gameState(page)).toast;
    if (!t.hidden && t.text.includes(needle)) {
      // Do not overwrite a good frame with a later fallback: the toast lasts 3 s.
      await shot(page, name);
      return name;
    }
    await sleep(50);
  }
  await shot(page, name);
  return name;
}

/** Wait for the one-off autosave tutorial toast so it cannot replace a quest toast. */
async function waitOutAutosaveToast(page) {
  const seen = await page
    .waitForFunction(
      () => {
        const t = document.getElementById('toast');
        return Boolean(t && !t.hidden && (t.textContent ?? '').includes('Ready for the Frontier'));
      },
      null,
      { timeout: 25000 },
    )
    .then(() => true)
    .catch(() => false);
  if (seen) await sleep(3300);
  return seen;
}

async function toggleJournal(page) {
  await page.locator('#btn-quests').click({ force: true });
  await sleep(600);
}

try {
  const vite = await preview({
    base: basePath,
    build: { outDir },
    preview: { host: '127.0.0.1', port, strictPort: true },
  });
  server = vite;
  browser = await chromium.launch({
    channel: 'chrome',
    headless: true,
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--js-flags=--max-old-space-size=2048'],
  });
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await context.newPage();
  page.on('pageerror', (e) => result.errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') result.errors.push(`console: ${m.text()}`);
  });

  // ---- 1. Real player start: shell -> create hero -> skip intro -> campaign map.
  await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.getByRole('button', { name: 'Single Player', exact: true }).waitFor({ timeout: 60000 });
  await tap(page.getByRole('button', { name: 'Single Player', exact: true }));
  await tap(page.getByRole('button', { name: 'Create New Hero', exact: true }));
  await page.locator('input[placeholder="Hero name"]').fill('Qwen', { force: true });
  await tap(page.getByRole('button', { name: 'Next', exact: true }));
  await sleep(300);
  await tap(page.locator('.sh-select-cls.warrior'));
  await tap(page.locator('.sh-select-sex.female'));
  await tap(page.getByRole('button', { name: 'Normal', exact: true }));
  await tap(page.getByRole('button', { name: 'BEGIN CAMPAIGN', exact: true }));
  const skip = page.getByRole('button', { name: /^Skip/ });
  await skip.waitFor({ timeout: 60000 });
  await tap(skip);
  await waitGame(page);
  log('campaign booted:', page.url());

  // ---- 2. Waypoints -> Thornwick Market (Town Hub).
  await tap(page.getByRole('button', { name: 'Waypoints', exact: true }));
  await sleep(500);
  await tap(page.locator('.waypoint-btn', { hasText: 'Thornwick Market' }).first());
  await sleep(2500);
  await waitGame(page);
  log('in town:', page.url());
  const start = await gameState(page);
  result.checks.arrivedTown = { pos: start.pos, zone: start.zone };
  // The first autosave fires a one-off tutorial toast; let it pass before quest talk.
  result.checks.autosaveTutorialSeen = await waitOutAutosaveToast(page);

  // ---- 3. Vane offer: real click with Accept / Decline.
  result.checks.offerOpened = await talkTo(page, 'field-willow-deserter', 'quest-accept');
  let st = await gameState(page);
  result.checks.offer = {
    title: st.panel.title,
    buttons: st.panel.choices.map((c) => c.text),
    body: st.panel.body,
  };
  if (!result.checks.offerOpened) throw new Error('Vane offer dialog did not open');
  await shot(page, 'phase2-quest-01-offer-accept-decline.png');

  // ---- 4. Decline: quest is not taken and the journal stays without it.
  await tap(page.locator('[data-testid="quest-decline"]'));
  await sleep(450);
  st = await gameState(page);
  result.checks.declinedClosed = st.panel.hidden === true;
  await toggleJournal(page);
  let journal = await journalText(page);
  result.checks.journalAfterDeclineHasQuest = journal.text.includes('Silt and Sorrow');
  await shot(page, 'phase2-quest-02-declined-journal-empty.png');
  await tap(page.locator('.journal-close-btn'));
  await sleep(450);

  // ---- 5. Talk again -> Accept -> "Quest accepted" toast + drop log + tracker.
  result.checks.offerAgain = await talkTo(page, 'field-willow-deserter', 'quest-accept');
  await tap(page.locator('[data-testid="quest-accept"]'));
  await shotWithToast(page, 'phase2-quest-03-accepted-toast.png', 'Quest accepted');
  st = await gameState(page);
  result.checks.accepted = {
    panelHidden: st.panel.hidden,
    toast: st.toast,
    dropLog: st.dropLog,
    gold: st.gold,
  };

  // ---- 6. Quest journal shows the accepted side quest + its escort objective.
  await toggleJournal(page);
  journal = await journalText(page);
  result.checks.journalAfterAcceptHasCard = journal.text.includes('Silt and Sorrow');
  const card = page.locator('.journal-quest-card', { hasText: 'Silt and Sorrow' }).first();
  if (await card.count()) await tap(card);
  await sleep(500);
  journal = await journalText(page);
  result.checks.journalDetail = journal.text.slice(journal.text.indexOf('SIDE QUEST'), journal.text.indexOf('SIDE QUEST') + 320);
  await shot(page, 'phase2-quest-04-journal-accepted.png');
  await tap(page.locator('.journal-close-btn'));
  await sleep(450);

  // ---- 7. Carry the escort out into the Outskirts and back into town.
  await page.evaluate(() => window.__game.queue({ type: 'move', ids: [0], x: 72, y: 21.5 }));
  let reachedOutskirts = false;
  for (let i = 0; i < 45; i++) {
    await sleep(900);
    const s = await gameState(page);
    if (!s.panel.hidden) {
      log('panel while walking out:', s.panel.title);
      await tap(page.locator('#panel-close'));
      await sleep(300);
      await page.evaluate(() => window.__game.queue({ type: 'move', ids: [0], x: 72, y: 21.5 }));
    }
    if (s.pos && s.pos[0] >= 67.5) {
      reachedOutskirts = true;
      break;
    }
  }
  result.checks.reachedOutskirts = reachedOutskirts;
  await sleep(1500);
  await page.evaluate(() => window.__game.queue({ type: 'move', ids: [0], x: 28.5, y: 23.2 }));
  let backInTown = false;
  for (let i = 0; i < 50; i++) {
    await sleep(900);
    const s = await gameState(page);
    if (!s.panel.hidden) await tap(page.locator('#panel-close')).catch(() => {});
    if (s.pos && s.pos[0] <= 29.5) {
      backInTown = true;
      break;
    }
  }
  result.checks.backInTown = backInTown;
  await sleep(1800); // escort safety runs every 500 ms in town

  // ---- 8. Vane turn-in dialog with Complete + reward preview.
  result.checks.turnInOpened = await talkTo(page, 'field-willow-deserter', 'quest-complete');
  st = await gameState(page);
  result.checks.turnIn = {
    title: st.panel.title,
    buttons: st.panel.choices.map((c) => c.text),
    body: st.panel.body,
    goldBefore: st.gold,
    xpBefore: st.xp,
  };
  if (!result.checks.turnInOpened) throw new Error('Vane turn-in dialog did not open');
  await sleep(250);
  await shot(page, 'phase2-quest-05-turnin-complete.png');

  // ---- 9. Complete -> reward toast, gold/XP applied, item in pack, drop log row.
  await tap(page.locator('[data-testid="quest-complete"]'));
  await shotWithToast(page, 'phase2-quest-06-completed-toast-reward.png', 'Quest complete');
  st = await gameState(page);
  result.checks.completed = {
    panelHidden: st.panel.hidden,
    toast: st.toast,
    gold: st.gold,
    xp: st.xp,
    level: st.level,
    dropLog: st.dropLog,
  };

  // ---- 10. Journal marks the quest Completed.
  await toggleJournal(page);
  const doneCard = page.locator('.journal-quest-card', { hasText: 'Silt and Sorrow' }).first();
  if (await doneCard.count()) await tap(doneCard);
  await sleep(500);
  journal = await journalText(page);
  result.checks.journalCompleted = {
    cardText: (await doneCard.count()) ? (await doneCard.innerText()).replace(/\s+/g, ' ') : '',
    detail: journal.text.slice(journal.text.indexOf('SIDE QUEST'), journal.text.indexOf('SIDE QUEST') + 320),
  };
  await shot(page, 'phase2-quest-07-journal-completed.png');
  await tap(page.locator('.journal-close-btn'));
  await sleep(450);

  // ---- 11. Brother Aldous (sq62): offer, Accept, hunt objective visible.
  result.checks.aldousOfferOpened = await talkTo(page, 'field-cairn-pilgrim', 'quest-accept');
  st = await gameState(page);
  result.checks.aldousOffer = {
    title: st.panel.title,
    buttons: st.panel.choices.map((c) => c.text),
    body: st.panel.body.slice(0, 260),
  };
  if (result.checks.aldousOfferOpened) {
    await shot(page, 'phase2-quest-08-aldous-offer.png');
    await tap(page.locator('[data-testid="quest-accept"]'));
    await shotWithToast(page, 'phase2-quest-09-aldous-accepted.png', 'Quest accepted');
    st = await gameState(page);
    result.checks.aldousAccepted = { panelHidden: st.panel.hidden, toast: st.toast, dropLog: st.dropLog };
    // Expand the tracker so the side quest objective is on screen.
    await page.keyboard.press('q').catch(() => {});
    await sleep(500);
    result.checks.trackerText = await page.evaluate(() =>
      [...document.querySelectorAll('.tracker-obj-list, .tracker-obj-row')]
        .map((e) => e.textContent.replace(/\s+/g, ' ').trim())
        .join(' | '),
    );
    await shot(page, 'phase2-quest-10-tracker-objective.png');
  }

  result.checks.errors = result.errors.length;
} catch (e) {
  result.failure = String(e && e.stack ? e.stack : e);
  result.errors.push(`failure: ${result.failure}`);
  try {
    if (browser) {
      const pages = browser.contexts().flatMap((c) => c.pages());
      if (pages[0]) await shot(pages[0], 'phase2-quest-failure.png');
    }
  } catch {
    /* ignore */
  }
} finally {
  await browser?.close().catch(() => {});
  await new Promise((resolve) => (server ? server.httpServer.close(resolve) : resolve()));
  if (reportPath) writeFileSync(reportPath, JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}
process.exit(result.failure || result.errors.length ? 1 : 0);
