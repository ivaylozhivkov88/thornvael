#!/usr/bin/env node
/**
 * hud-coverage.mjs — persistent HUD coverage on phone / desktop viewports.
 *
 * Opens the live mission, removes any blocking dialogue overlay, then measures the
 * union area of every persistent HUD element against the viewport.
 *
 * Usage:
 *   node tools/hud-coverage.mjs                 # measure, exit 1 over budget
 *   node tools/hud-coverage.mjs --label=after   # + save hud-after-<w>x<h>.png
 *   node tools/hud-coverage.mjs --base=http://localhost:4179
 *
 * Limits: phone landscape (>500px wide) 28%, phone portrait 32%.
 * Desktop (1366x650) is informational only.
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const args = new Map(
  process.argv.slice(2).map((a) => {
    const [k, ...rest] = a.replace(/^--/, '').split('=');
    return [k, rest.join('=') || true];
  }),
);

const BASE = String(args.get('base') || 'http://localhost:4179');
const URL_PATH = '/thornvael/?mission=act1-world&campaign=m01-blood-at-the-ford';
const LABEL = args.get('label') ? String(args.get('label')) : null;
const SHOT_DIR = 'C:\\Users\\SD\\AppData\\Local\\Temp\\opencode';

const VIEWPORTS = [
  { name: '780x360', width: 780, height: 360, phone: true, limit: 0.28 },
  { name: '844x390', width: 844, height: 390, phone: true, limit: 0.28 },
  { name: '360x780', width: 360, height: 780, phone: true, limit: 0.32 },
  { name: '1366x650', width: 1366, height: 650, phone: false, limit: null },
];

// Persistent HUD chrome (what stays painted on screen during play). The dialogue
// overlay is modal and the joystick is virtual input, so neither counts. The bottom
// HUD's flex wrapper is transparent — measure its painted wings and centre panel
// instead of the full-width bounding box.
const ELEMENTS = [
  { key: 'topbar', sel: '.bar' },
  { key: 'bottom', sel: '#gothic-hud .hud-left' },
  { key: 'bottom', sel: '#gothic-hud .hud-center' },
  { key: 'bottom', sel: '#gothic-hud .hud-right' },
  { key: 'tracker', sel: '.gothic-hud-tracker, #objectives' },
  { key: 'squad', sel: '.squad-bar' },
];

function cellUnion(rects, width, height, cell = 2) {
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const grid = new Uint8Array(cols * rows);
  for (const r of rects) {
    const x0 = Math.max(0, Math.floor(r.x / cell));
    const y0 = Math.max(0, Math.floor(r.y / cell));
    const x1 = Math.min(cols, Math.ceil((r.x + r.width) / cell));
    const y1 = Math.min(rows, Math.ceil((r.y + r.height) / cell));
    for (let y = y0; y < y1; y++) {
      const row = y * cols;
      for (let x = x0; x < x1; x++) grid[row + x] = 1;
    }
  }
  let n = 0;
  for (let i = 0; i < grid.length; i++) n += grid[i];
  return (n * cell * cell) / (width * height);
}

const browser = await chromium.launch();

const results = [];
let failures = 0;

for (const vp of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    isMobile: vp.phone,
    hasTouch: vp.phone,
    userAgent: vp.phone
      ? 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Mobile Safari/537.36'
      : undefined,
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('pageerror', (e) => consoleErrors.push(String(e)));
  await page.goto(`${BASE}${URL_PATH}`, { waitUntil: 'domcontentloaded', timeout: 60_000 });

  // The HUD is built synchronously in index.html; give the module time to settle
  // (hero creation, gothic HUD wiring) and fonts time to load.
  await page.waitForSelector('#gothic-hud', { timeout: 30_000 }).catch(() => {});
  await page.waitForTimeout(2500);
  // Wait for the quest tracker pill to be laid out (it mounts with the mission script).
  await page
    .waitForFunction(
      () => {
        const el = document.querySelector('.gothic-hud-tracker, #objectives');
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      },
      null,
      { timeout: 8000 },
    )
    .catch(() => {});
  await page.evaluate(async () => {
    document.querySelectorAll('.gothic-dialogue-overlay').forEach((el) => el.remove());
    document.querySelectorAll('#create, .loading-screen, #loadingscreen').forEach((el) => {
      if (el instanceof HTMLElement) el.hidden = true;
    });
    if (document.fonts?.ready) await document.fonts.ready;
  });
  await page.waitForTimeout(400);
  // Re-run the bar height sync so --hud-top matches the (possibly compact) bar.
  await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  await page.waitForTimeout(300);

  const measured = await page.evaluate((elements) => {
    const out = [];
    for (const { key, sel } of elements) {
      const el = document.querySelector(sel);
      if (!el) continue;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      out.push({ key, x: r.x, y: r.y, width: r.width, height: r.height });
    }
    return {
      rects: out,
      compact: document.body.classList.contains('hud-compact'),
      vw: innerWidth,
      vh: innerHeight,
    };
  }, ELEMENTS);

  const coverage = cellUnion(measured.rects, measured.vw, measured.vh);
  const limit = vp.limit;
  const over = limit !== null && coverage > limit;
  if (over) failures++;
  results.push({ vp, measured, coverage, limit, over, consoleErrors });

  if (LABEL) {
    await mkdir(SHOT_DIR, { recursive: true });
    await page.screenshot({
      path: `${SHOT_DIR}\\hud-${LABEL}-${vp.name}.png`,
      fullPage: false,
    });
  }
  await context.close();
}

await browser.close();

const pct = (n) => `${(n * 100).toFixed(1)}%`;
console.log('\nPersistent HUD coverage (dialogue hidden, union of HUD rects)\n');
console.log(
  ['viewport', 'compact', 'topbar', 'bottom', 'tracker', 'squad', 'coverage', 'limit', 'verdict']
    .map((h, i) => h.padEnd([10, 8, 11, 11, 11, 11, 10, 7, 8][i]))
    .join(''),
);
console.log('-'.repeat(96));
for (const { vp, measured, coverage, limit, over } of results) {
  const groupArea = {};
  for (const r of measured.rects) {
    groupArea[r.key] = (groupArea[r.key] || 0) + r.width * r.height;
  }
  const share = (k) =>
    groupArea[k] ? pct(groupArea[k] / (measured.vw * measured.vh)) : '-';
  const verdict = limit === null ? 'info' : over ? 'FAIL' : 'ok';
  console.log(
    [
      vp.name,
      measured.compact ? 'yes' : 'no',
      share('topbar'),
      share('bottom'),
      share('tracker'),
      share('squad'),
      pct(coverage),
      limit === null ? '-' : pct(limit),
      verdict,
    ]
      .map((c, i) => String(c).padEnd([10, 8, 11, 11, 11, 11, 10, 7, 8][i]))
      .join(''),
  );
}
console.log('');
for (const r of results) {
  if (r.consoleErrors.length) {
    console.log(`page errors at ${r.vp.name}: ${r.consoleErrors.slice(0, 3).join(' | ')}`);
  }
}
if (failures) {
  console.log(`\n${failures} viewport(s) over the persistent-HUD budget.`);
  process.exit(1);
}
console.log('All phone viewports within the persistent-HUD budget.');
