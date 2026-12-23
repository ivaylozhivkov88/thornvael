/**
 * Phase 2 live probe: bottom dialogue dock, grouped loot/grail feed and toast slot.
 * Runs the real production build through vite preview in full Chrome (channel: chrome,
 * headless), stages real ground bags (potion, rune, unique) and real pickups, and records
 * layout rectangles + screenshots at 1280x720 desktop and 390x844 phone.
 *
 * Usage: node tools/phase2-dlg-live-probe.mjs --out D:/_tmp_p2_after_dist --port 5281
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { preview } from 'vite';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const outDir = opt('out', 'dist');
const port = Number(opt('port', '5281'));
const shotsDir = opt('shots', 'docs/screenshots');
const prefix = opt('prefix', 'phase2-dlg');
const jsonOut = opt('json', 'C:/Users/SD/AppData/Local/Temp/opencode/phase2-dlg-live.json');
const base = `http://127.0.0.1:${port}/thornvael/`;
const bootUrl = `${base}?mission=act1-world&campaign=town-thornwick&hero=archer,f,medium&playtest=1`;
mkdirSync(shotsDir, { recursive: true });

const results = { outDir, base, chrome: null, checks: {}, shots: [], errors: [] };

const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port, strictPort: true } });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
results.chrome = browser.version();

function watch(page, tag) {
  page.on('pageerror', (e) => results.errors.push(`${tag} pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') results.errors.push(`${tag} console: ${m.text()}`);
  });
}

async function shot(page, name) {
  const rel = join(shotsDir, name);
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      // Two paint frames so the WebGL canvas is composited with the DOM layer.
      await page.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(null)))),
      );
      await page.screenshot({ path: rel, timeout: 20000 });
      results.shots.push(name);
      return;
    } catch {
      await page.waitForTimeout(800);
    }
  }
  throw new Error(`screenshot failed: ${name}`);
}

async function rects(page, selectors) {
  return page.evaluate((sels) => {
    const out = {};
    for (const sel of sels) {
      const el = document.querySelector(sel);
      if (!el) {
        out[sel] = null;
        continue;
      }
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      out[sel] = {
        x: Math.round(r.x),
        y: Math.round(r.y),
        w: Math.round(r.width),
        h: Math.round(r.height),
        right: Math.round(r.right),
        bottom: Math.round(r.bottom),
        z: cs.zIndex,
        visibility: cs.visibility,
        display: cs.display,
      };
    }
    return out;
  }, selectors);
}

const overlap = (a, b) =>
  Boolean(a && b) &&
  a.w > 0 &&
  a.h > 0 &&
  b.w > 0 &&
  b.h > 0 &&
  a.x < b.right &&
  a.right > b.x &&
  a.y < b.bottom &&
  a.bottom > b.y;

async function closeDialogues(page) {
  let quietSince = Date.now();
  for (let i = 0; i < 200; i++) {
    const dlg = page.locator('#gothic-dialogue');
    const visible = await dlg.isVisible().catch(() => false);
    if (!visible) {
      if (Date.now() - quietSince >= 750) return;
      await page.waitForTimeout(100);
      continue;
    }
    quietSince = Date.now();
    const btn = dlg.locator('.gothic-continue-btn, .optional-choice-btn, .commander-choice-btn').first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.evaluate((el) => el.click()).catch(() => {});
    } else {
      await page.keyboard.press('Space').catch(() => {});
    }
    await page.waitForTimeout(110);
  }
  throw new Error('dialogue did not close');
}

async function waitQualitySettled(page) {
  let last = null;
  let since = Date.now();
  const start = Date.now();
  while (Date.now() - start < 9000) {
    const g = await page.evaluate(() => window.__game?.stats?.().graphics ?? null);
    if (g !== last) {
      last = g;
      since = Date.now();
    } else if (Date.now() - since >= 1400) {
      return g;
    }
    await page.waitForTimeout(300);
  }
  return last;
}

async function boot(page) {
  await page.goto(bootUrl, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 180000 });
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 120000 });
  await page.waitForTimeout(900);
  await closeDialogues(page);
  await page.waitForTimeout(400);
}

async function openReviewDialogue(page) {
  await page.evaluate(() => window.__game.mission.briefing(() => {}, 'review'));
  await page.locator('#gothic-dialogue').waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForTimeout(450);
  // Finish typewriter without advancing the page.
  await page
    .locator('.gothic-dialogue-frame')
    .click({ position: { x: 10, y: 10 }, force: true })
    .catch(() => {});
  await page.waitForTimeout(250);
}

/** Stage three real ground bags next to the hero: potion (base), rune (rare grail), unique (rare grail). */
async function stageGroundLoot(page) {
  return page.evaluate(() => {
    const s = window.__game.sim;
    const cb = s.cb;
    const FP = 128;
    const hero = s.hero;
    const hx = s.x[hero.id];
    const hy = s.y[hero.id];
    const markExplored = (px, py) => {
      const w = s.map.w;
      const h = s.map.h;
      const tx = Math.floor(px / FP);
      const ty = Math.floor(py / FP);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const x = tx + dx;
          const y = ty + dy;
          if (x >= 0 && x < w && y >= 0 && y < h) s.explored[y * w + x] = 1;
        }
      }
    };
    const freeBag = () => {
      for (let i = 0; i < cb.bI.length; i++) if (!cb.bI[i]) return i;
      return -1;
    };
    const placeBag = (itemId, dxTiles, dyTiles) => {
      const b = freeBag();
      if (b < 0) throw new Error('no free bag slot');
      const px = Math.round(hx + dxTiles * FP);
      const py = Math.round(hy + dyTiles * FP);
      cb.bX[b] = px;
      cb.bY[b] = py;
      cb.bI[b] = itemId + 1;
      markExplored(px, py);
      return b;
    };

    let potionId = -1;
    for (const stack of hero.inv) {
      const d = s.getItemDef(stack.item);
      if (d && d.name === 'Healing Draught') {
        potionId = stack.item;
        break;
      }
    }
    if (potionId < 0) throw new Error('no Healing Draught in starter inventory');

    let runeId = -1;
    let baseId = -1;
    let baseDef = null;
    for (let id = 0; id < 1000; id++) {
      const d = s.getItemDef(id);
      if (!d) continue;
      if (runeId < 0 && d.name === 'Rune of Eldun') runeId = id;
      if (baseId < 0 && d.kind === 0 && d.name === 'Thorn Blade') {
        baseId = id;
        baseDef = d;
      }
    }
    if (runeId < 0 || baseId < 0 || !baseDef) throw new Error('missing base/rune item defs');

    const uniqueName = 'Reliquary Test Relic';
    const uniqDef = {
      ...baseDef,
      name: uniqueName,
      trueName: uniqueName,
      rarity: 'unique',
      lore: 'Staged for the live dialogue/loot/grail layout probe.',
    };
    const uniqInst = s.createItemInstance(baseId, 'unique', uniqDef);

    markExplored(hx, hy);
    const bags = {
      potion: placeBag(potionId, 1.25, 0.35),
      rune: placeBag(runeId, -1.25, 0.35),
      unique: placeBag(uniqInst.id, 0.15, 1.15),
    };
    return { bags, uniqueName, runeName: 'Rune of Eldun', potionName: 'Healing Draught' };
  });
}

async function waitForLabel(page, text) {
  await page.waitForFunction(
    (t) =>
      [...document.querySelectorAll('.relic-loot-label')].some(
        (el) => el.offsetParent !== null && (el.textContent || '').includes(t),
      ),
    text,
    { timeout: 8000 },
  );
}

async function clickLabelAndWaitRow(page, labelText, rowText) {
  const label = page.locator('.relic-loot-label', { hasText: labelText }).first();
  await label.waitFor({ state: 'visible', timeout: 8000 });
  await label.click({ force: true, timeout: 15000 }).catch(async () => {
    await label.evaluate((el) => el.click());
  });
  await page.waitForFunction(
    (t) => [...document.querySelectorAll('#drop-log .drop-log__row')].some((el) => (el.textContent || '').includes(t)),
    rowText,
    { timeout: 12000 },
  );
}

async function setupDesktop() {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  watch(page, 'desktop');
  await boot(page);

  // --- Dialogue dock ---
  await openReviewDialogue(page);
  const dlg = await rects(page, [
    '#gothic-dialogue',
    '.gothic-dialogue-frame',
    '.gothic-portrait-wrapper',
    '.gothic-dialogue-footer',
    '.gothic-continue-btn',
    '.gothic-hud',
    '.hud-left',
    '.hud-center',
    '#belt-container',
    '#toast',
    '#drop-log',
    '#mission-dispatch',
    '#objectives',
    '.squad-bar',
    '#loot-overlay',
  ]);
  await shot(page, `${prefix}-dialogue-desktop.png`);
  results.checks.desktopDialogue = {
    frame: dlg['.gothic-dialogue-frame'],
    hudTop: dlg['.gothic-hud']?.y,
    frameAboveHud: dlg['.gothic-dialogue-frame'].bottom <= dlg['.gothic-hud'].y,
    frameCentered: Math.abs((dlg['.gothic-dialogue-frame'].x + dlg['.gothic-dialogue-frame'].right) / 2 - 640) <= 1,
    frameInViewport:
      dlg['.gothic-dialogue-frame'].x >= 0 &&
      dlg['.gothic-dialogue-frame'].right <= 1280 &&
      dlg['.gothic-dialogue-frame'].y >= 0 &&
      dlg['.gothic-dialogue-frame'].bottom <= 720,
    continueInsideFrame:
      dlg['.gothic-continue-btn'].y >= dlg['.gothic-dialogue-frame'].y &&
      dlg['.gothic-continue-btn'].bottom <= dlg['.gothic-dialogue-frame'].bottom,
    overlapsHud: overlap(dlg['.gothic-dialogue-frame'], dlg['.gothic-hud']),
    overlayZ: dlg['#gothic-dialogue'].z,
    hudOverlaysHiddenWhileDialogue: {
      toast: dlg['#toast'].visibility === 'hidden',
      dropLog: dlg['#drop-log'].visibility === 'hidden',
      dispatch: dlg['#mission-dispatch'].visibility === 'hidden',
      objectives: dlg['#objectives'].visibility === 'hidden',
      squadBar: dlg['.squad-bar'].visibility === 'hidden',
      lootOverlay: dlg['#loot-overlay'].visibility === 'hidden',
    },
  };
  await closeDialogues(page);
  await page.waitForTimeout(300);

  // Hold ALT so the freshly staged labels stay visible like the real loot key.
  await page.keyboard.down('Alt');
  await page.waitForTimeout(120);
  // --- Ground labels: only rare grail bags say NEW GRAIL ---
  const staged = await stageGroundLoot(page);
  results.staged = staged;
  await waitForLabel(page, staged.potionName);
  await waitForLabel(page, staged.runeName);
  await waitForLabel(page, staged.uniqueName);
  const labels = await page.evaluate(() =>
    [...document.querySelectorAll('.relic-loot-label')].map((el) => ({
      text: el.textContent || '',
      newGrail: el.classList.contains('relic-loot-new-grail'),
      z: getComputedStyle(el).zIndex,
    })),
  );
  await shot(page, `${prefix}-ground-labels-desktop.png`);
  results.checks.desktopLabels = {
    labels,
    potionNoGrail: labels.some((l) => l.text.includes('Healing Draught') && !l.newGrail && !/NEW GRAIL/.test(l.text)),
    runeHasGrail: labels.some((l) => l.text.includes('Rune of Eldun') && l.newGrail && l.text.includes('NEW GRAIL')),
    uniqueHasGrail: labels.some(
      (l) => l.text.includes('Reliquary Test Relic') && l.newGrail && l.text.includes('NEW GRAIL'),
    ),
    newGrailCount: labels.filter((l) => l.newGrail).length,
  };

  // --- Real pickups -> drop log + grail rows ---
  await clickLabelAndWaitRow(page, staged.potionName, staged.potionName);
  await clickLabelAndWaitRow(page, staged.uniqueName, staged.uniqueName);
  await page.waitForFunction(
    (name) =>
      [...document.querySelectorAll('#drop-log .drop-log__row[data-kind="grail"]')].some((el) =>
        (el.textContent || '').includes(name),
      ),
    staged.uniqueName,
    { timeout: 6000 },
  );
  await page.keyboard.up('Alt');

  // Trigger a real toast via the empty belt slot 3.
  await page
    .locator('#belt-slot-3')
    .click({ force: true })
    .catch(async () => {
      await page.locator('#belt-slot-3').evaluate((el) => el.click());
    });
  await page.waitForFunction(
    () => {
      const t = document.getElementById('toast');
      return t && !t.hidden && (t.textContent || '').trim().length > 0;
    },
    null,
    { timeout: 5000 },
  );
  await page.waitForTimeout(120);
  const feed = await rects(page, [
    '#drop-log',
    '#toast',
    '.gothic-hud',
    '.hud-left',
    '.hud-center',
    '#belt-container',
    '#utility-buttons',
    '#toast',
  ]);
  const rows = await page.evaluate(() =>
    [...document.querySelectorAll('#drop-log .drop-log__row')].map((el) => ({
      kind: el.dataset.kind,
      text: (el.textContent || '').trim(),
      color: getComputedStyle(el.querySelector('.drop-log__text')).color,
    })),
  );
  const toastText = await page.locator('#toast').innerText();
  await shot(page, `${prefix}-loot-grail-toast-desktop.png`);
  results.checks.desktopFeed = {
    rects: feed,
    rows,
    toastText,
    feedLeftOfHudNotOverlapping:
      !overlap(feed['#drop-log'], feed['.hud-left']) && !overlap(feed['#drop-log'], feed['.hud-center']),
    feedAboveHud: feed['#drop-log'].bottom <= feed['.gothic-hud'].y,
    toastClearOfHud: !overlap(feed['#toast'], feed['.hud-center']) && !overlap(feed['#toast'], feed['.hud-left']),
    toastClearOfFeed: !overlap(feed['#toast'], feed['#drop-log']),
    toastAtBottomRight: feed['#toast'].right >= 1250 && feed['#toast'].bottom >= 690,
    grailRows: rows.filter((r) => r.kind === 'grail').map((r) => r.text),
    grailRowColor: rows.find((r) => r.kind === 'grail')?.color ?? null,
    potionRowIsNormalItem: rows.some((r) => r.kind === 'item' && r.text.includes(staged.potionName)),
  };

  // --- Open Inventory while toast/feed exist: nothing from HUD paints over the sheet ---
  await page
    .locator('#btn-inv')
    .click({ force: true })
    .catch(async () => {
      await page.locator('#btn-inv').evaluate((el) => el.click());
    });
  await page.locator('#sheet').waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForFunction(
    () => {
      const o = document.getElementById('objectives');
      const t = document.getElementById('toast');
      const d = document.getElementById('drop-log');
      return (
        (!o || getComputedStyle(o).visibility === 'hidden') &&
        (!t || getComputedStyle(t).visibility === 'hidden') &&
        (!d || getComputedStyle(d).visibility === 'hidden')
      );
    },
    null,
    { timeout: 3000 },
  );
  const inv = await rects(page, [
    '#sheet',
    '#toast',
    '#drop-log',
    '#mission-dispatch',
    '#objectives',
    '#loot-overlay',
    '.squad-bar',
  ]);
  await shot(page, `${prefix}-inventory-clean-desktop.png`);
  results.checks.desktopInventory = {
    sheet: inv['#sheet'],
    rawObjectives: inv['#objectives'],
    toastHidden: inv['#toast'].visibility === 'hidden',
    feedHidden: inv['#drop-log'].visibility === 'hidden',
    dispatchHidden: inv['#mission-dispatch'].visibility === 'hidden',
    objectivesHidden: inv['#objectives'].visibility === 'hidden',
    lootHidden: inv['#loot-overlay'].visibility === 'hidden',
    squadHidden: inv['.squad-bar'].visibility === 'hidden',
  };
  await page.evaluate(() => window.__game.heroUi.close());
  await page.waitForTimeout(200);

  await context.close();
}

async function setupPhone() {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  watch(page, 'phone');
  await boot(page);
  await waitQualitySettled(page);
  const compact = await page.evaluate(() => document.body.classList.contains('hud-compact'));

  await openReviewDialogue(page);
  const dlg = await rects(page, [
    '.gothic-dialogue-frame',
    '.gothic-continue-btn',
    '.gothic-dialogue-footer',
    '.gothic-hud',
    '.hud-center',
    '#toast',
    '#drop-log',
    '#mission-dispatch',
  ]);
  await shot(page, `${prefix}-dialogue-mobile.png`);
  results.checks.phoneDialogue = {
    compact,
    frame: dlg['.gothic-dialogue-frame'],
    hudTop: dlg['.gothic-hud']?.y,
    frameAboveHud: dlg['.gothic-dialogue-frame'].bottom <= dlg['.gothic-hud'].y,
    frameInViewport:
      dlg['.gothic-dialogue-frame'].x >= 0 &&
      dlg['.gothic-dialogue-frame'].right <= 390 &&
      dlg['.gothic-dialogue-frame'].y >= 0 &&
      dlg['.gothic-dialogue-frame'].bottom <= 844,
    continueInsideFrame:
      dlg['.gothic-continue-btn'].y >= dlg['.gothic-dialogue-frame'].y &&
      dlg['.gothic-continue-btn'].bottom <= dlg['.gothic-dialogue-frame'].bottom,
    overlapsHud: overlap(dlg['.gothic-dialogue-frame'], dlg['.gothic-hud']),
    toastHidden: dlg['#toast'].visibility === 'hidden',
    feedHidden: dlg['#drop-log'].visibility === 'hidden',
    dispatchHidden: dlg['#mission-dispatch'].visibility === 'hidden',
  };
  await closeDialogues(page);
  await page.waitForTimeout(300);

  const staged = await page.evaluate(() => {
    const s = window.__game.sim;
    const cb = s.cb;
    const FP = 128;
    const hx = s.x[s.hero.id];
    const hy = s.y[s.hero.id];
    const w = s.map.w;
    const h = s.map.h;
    const tx = Math.floor(hx / FP);
    const ty = Math.floor(hy / FP);
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const x = tx + dx;
        const y = ty + dy;
        if (x >= 0 && x < w && y >= 0 && y < h) s.explored[y * w + x] = 1;
      }
    }
    let baseId = -1;
    let baseDef = null;
    for (let id = 0; id < 1000; id++) {
      const d = s.getItemDef(id);
      if (d && d.kind === 0 && d.name === 'Thorn Blade') {
        baseId = id;
        baseDef = d;
        break;
      }
    }
    const uniqueName = 'Reliquary Test Relic';
    const inst = s.createItemInstance(baseId, 'unique', {
      ...baseDef,
      name: uniqueName,
      trueName: uniqueName,
      rarity: 'unique',
      lore: 'Staged for the live mobile probe.',
    });
    let b = -1;
    for (let i = 0; i < cb.bI.length; i++) {
      if (!cb.bI[i]) {
        b = i;
        break;
      }
    }
    cb.bX[b] = Math.round(hx + 0.6 * FP);
    cb.bY[b] = Math.round(hy);
    cb.bI[b] = inst.id + 1;
    return { uniqueName };
  });
  await waitForLabel(page, staged.uniqueName);
  const labels = await page.evaluate(() =>
    [...document.querySelectorAll('.relic-loot-label')].map((el) => ({
      text: el.textContent || '',
      newGrail: el.classList.contains('relic-loot-new-grail'),
    })),
  );
  await shot(page, `${prefix}-ground-labels-mobile.png`);

  const label = page.locator('.relic-loot-label', { hasText: staged.uniqueName }).first();
  await label.click({ force: true, timeout: 15000 }).catch(async () => {
    await label.evaluate((el) => el.click());
  });
  await page.waitForFunction(
    (name) => {
      const t = document.getElementById('toast');
      return (
        t &&
        !t.hidden &&
        getComputedStyle(t).visibility !== 'hidden' &&
        (t.textContent || '').includes('NEW GRAIL') &&
        (t.textContent || '').includes(name)
      );
    },
    staged.uniqueName,
    { timeout: 12000 },
  );
  const toastAtCapture = await page.locator('#toast').innerText();
  const mobile = await rects(page, ['#toast', '.gothic-hud', '.hud-center', '#drop-log', '#mission-dispatch']);
  const toastRect = mobile['#toast'];
  const hudTop = mobile['.gothic-hud'].y;
  const dropLogDisplay = mobile['#drop-log'].display;
  await shot(page, `${prefix}-grail-toast-mobile.png`);
  results.checks.phoneFeed = {
    compact,
    labels,
    dropLogDisplay,
    toastText: toastAtCapture,
    toastShowsGrail: /NEW GRAIL/.test(toastAtCapture) && toastAtCapture.includes(staged.uniqueName),
    toast: toastRect,
    hudTop,
    toastAboveHud: toastRect.bottom <= hudTop,
    toastInViewport:
      toastRect.x >= 0 && toastRect.right <= 390 && toastRect.y >= 0 && toastRect.bottom <= 844,
    toastOverlapsHud: overlap(toastRect, { x: 0, y: hudTop, w: 390, h: 844 - hudTop, right: 390, bottom: 844 }),
  };

  await context.close();
}

try {
  await setupDesktop();
  await setupPhone();
} catch (e) {
  results.failure = String(e?.stack ?? e);
  results.errors.push(`probe failure: ${String(e?.message ?? e)}`);
} finally {
  writeFileSync(jsonOut, JSON.stringify(results, null, 2));
  await browser.close().catch(() => {});
  await new Promise((resolve) => server.httpServer.close(resolve));
}

const c = results.checks;
const ok =
  !results.failure &&
  results.errors.length === 0 &&
  c.desktopDialogue?.frameAboveHud &&
  c.desktopDialogue?.frameCentered &&
  c.desktopDialogue?.frameInViewport &&
  c.desktopDialogue?.continueInsideFrame &&
  c.desktopDialogue?.overlapsHud === false &&
  Object.values(c.desktopDialogue?.hudOverlaysHiddenWhileDialogue ?? {}).every(Boolean) &&
  c.desktopLabels?.potionNoGrail &&
  c.desktopLabels?.runeHasGrail &&
  c.desktopLabels?.uniqueHasGrail &&
  c.desktopLabels?.newGrailCount === 2 &&
  c.desktopFeed?.feedLeftOfHudNotOverlapping &&
  c.desktopFeed?.feedAboveHud &&
  c.desktopFeed?.toastClearOfHud &&
  c.desktopFeed?.toastClearOfFeed &&
  c.desktopFeed?.toastAtBottomRight &&
  c.desktopFeed?.grailRows?.length === 1 &&
  c.desktopFeed?.potionRowIsNormalItem &&
  c.desktopInventory?.toastHidden &&
  c.desktopInventory?.feedHidden &&
  c.desktopInventory?.dispatchHidden &&
  c.desktopInventory?.objectivesHidden &&
  c.desktopInventory?.lootHidden &&
  c.desktopInventory?.squadHidden &&
  c.phoneDialogue?.frameAboveHud &&
  c.phoneDialogue?.frameInViewport &&
  c.phoneDialogue?.continueInsideFrame &&
  c.phoneDialogue?.overlapsHud === false &&
  c.phoneDialogue?.toastHidden &&
  c.phoneDialogue?.feedHidden &&
  c.phoneDialogue?.dispatchHidden &&
  c.phoneFeed?.dropLogDisplay === 'none' &&
  c.phoneFeed?.toastShowsGrail &&
  c.phoneFeed?.toastAboveHud &&
  c.phoneFeed?.toastInViewport &&
  c.phoneFeed?.toastOverlapsHud === false;
results.ok = ok;
writeFileSync(jsonOut, JSON.stringify(results, null, 2));
console.log(
  JSON.stringify(
    {
      ok,
      chrome: results.chrome,
      failure: results.failure ?? null,
      errors: results.errors,
      shots: results.shots,
      checks: results.checks,
    },
    null,
    2,
  ),
);
process.exit(ok ? 0 : 1);
