// Paket18 claim 3 live probe: shop closed at night, open by day, tavern "Rest until dawn".
// Run against a local preview server: P18_URL=http://localhost:5300/thornvael/ node tools/paket18-night-town-live.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.env.P18_URL ?? 'http://localhost:5300/thornvael/';
const outDir = 'docs/screenshots';
mkdirSync(outDir, { recursive: true });

const SHOP = 1;
const TAVERN = 0;

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { base, shots: [], errors: [] };

const CLOCK_CSS =
  '#clock{display:inline-block !important;visibility:visible !important;' +
  'position:fixed !important;top:10px;right:16px;z-index:99999;padding:4px 10px;' +
  'background:rgba(8,10,14,.82);border:1px solid #8a6b3a;border-radius:6px;' +
  'color:#f0e2bd;font:600 16px/1.2 "Segoe UI",system-ui,sans-serif;}';

async function boot(page, time) {
  const url = `${base}?mission=market&campaign=town-thornwick&hero=warrior,m,medium&playtest=1&time=${time}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero && window.__game?.dayNight), undefined, {
    timeout: 240000,
  });
  const loading = page.locator('#tv-loading-screen');
  if (await loading.count()) await loading.waitFor({ state: 'hidden', timeout: 240000 });
  for (let i = 0; i < 20; i++) {
    const overlay = page.locator('#gothic-dialogue:visible, .gothic-dialogue-overlay:visible').first();
    if (!(await overlay.count())) break;
    const btn = overlay
      .locator('button.gothic-continue-btn:visible, button.optional-choice-btn:visible, button.commander-choice-btn:visible')
      .first();
    if (!(await btn.count())) break;
    await btn.click().catch(() => undefined);
    await page.waitForTimeout(120);
  }
  await page.addStyleTag({ content: CLOCK_CSS });
  await page.evaluate(() => {
    const el = document.getElementById('clock');
    if (el) el.hidden = false;
  });
  await page.waitForTimeout(300);
  return url;
}

async function tapRole(page, role) {
  return page.evaluate((role) => {
    const g = window.__game;
    const t = g.sim.towns[0];
    const c = t.centre[role];
    g.sim.place(0, c[0], c[1] - 1);
    g.centerOn(c[0], c[1]);
    const [x, y] = g.tile(c[0], c[1]);
    const hit = g.townTap(x, y);
    return { hit, centre: c, door: t.door[role], town: t.def.name };
  }, role);
}

async function snap(page, name) {
  const info = await page.evaluate(() => {
    const g = window.__game;
    const el = document.getElementById('clock');
    const toastEl = document.getElementById('toast');
    return {
      bridge: g.dayNight(),
      clockDom: el?.textContent ?? null,
      dayOffset: g.sim.dayOffset,
      tick: g.sim.tick,
      townOpen: Boolean(g.townUi?.open),
      toast: toastEl && !toastEl.hidden ? toastEl.textContent?.trim() ?? '' : null,
      hp: g.sim.cb.hp[0],
      hpMax: g.sim.cb.hpMax[0],
      mana: g.sim.cb.mana[0],
      manaMax: g.sim.cb.manaMax[0],
      gold: g.sim.cb.gold[0],
      restButtonVisible: Boolean(document.querySelector('[data-testid="tavern-rest"]')),
      townPanelVisible: Boolean(document.querySelector('[data-testid="town-panel"]')?.offsetParent),
    };
  });
  const path = `${outDir}/${name}.png`;
  await page.screenshot({ path });
  return { name, path, ...info };
}

try {
  // 1. Night (21:00): tapping the shop gives the closed line and does not open the shop UI.
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console: ${m.text()}`);
    });
    const url = await boot(page, '21');
    const tap = await tapRole(page, SHOP);
    let closedToast = null;
    for (let i = 0; i < 30; i++) {
      await page.waitForTimeout(150);
      const st = await page.evaluate(() => {
        const g = window.__game;
        const t = document.getElementById('toast');
        return {
          open: Boolean(g.townUi?.open),
          toast: t && !t.hidden ? t.textContent?.trim() ?? '' : '',
        };
      });
      if (!st.open && st.toast.includes('closed')) {
        closedToast = st.toast;
        break;
      }
    }
    const shot = await snap(page, 'paket18-c3-shop-closed-night');
    const entry = { ...shot, url, tap, closedToast, errors };
    report.shots.push(entry);
    if (errors.length) report.errors.push({ name: shot.name, errors });
    if (entry.townOpen || !entry.toast?.includes('closed') || entry.bridge.clock !== '21:00') {
      console.error('VALIDATION FAILED shop-closed-night', entry);
      process.exitCode = 1;
    }
    await page.close();
  }

  // 2. Day (12:00): the shop opens normally.
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console: ${m.text()}`);
    });
    const url = await boot(page, '12');
    const tap = await tapRole(page, SHOP);
    await page
      .locator('[data-testid="town-panel"]')
      .waitFor({ state: 'visible', timeout: 15000 })
      .catch(() => undefined);
    await page.waitForTimeout(700);
    const shot = await snap(page, 'paket18-c3-shop-open-day');
    const entry = { ...shot, url, tap, errors };
    report.shots.push(entry);
    if (errors.length) report.errors.push({ name: shot.name, errors });
    if (!entry.townOpen || entry.bridge.clock !== '12:00') {
      console.error('VALIDATION FAILED shop-open-day', entry);
      process.exitCode = 1;
    }
    await page.close();
  }

  // 3. Night (21:00): tavern opens, shows "Rest until dawn", rest skips to 06:00 and heals.
  {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console: ${m.text()}`);
    });
    const url = await boot(page, '21');
    const before = await page.evaluate(() => {
      const g = window.__game;
      g.sim.cb.hp[0] = Math.max(1, Math.floor(g.sim.cb.hpMax[0] * 0.25));
      g.sim.cb.mana[0] = 0;
      return { hp: g.sim.cb.hp[0], hpMax: g.sim.cb.hpMax[0], mana: g.sim.cb.mana[0], gold: g.sim.cb.gold[0] };
    });
    const tap = await tapRole(page, TAVERN);
    await page.locator('[data-testid="tavern-rest"]').waitFor({ state: 'visible', timeout: 15000 });
    await page.waitForTimeout(500);
    const atTavern = await snap(page, 'paket18-c3-tavern-rest-night');
    const rested = { ...atTavern, url, tap, before, errors };
    report.shots.push(rested);
    await page.locator('[data-testid="tavern-rest"]').click();
    await page.waitForTimeout(350);
    const after = await snap(page, 'paket18-c3-after-rest-0600');
    const afterEntry = { ...after, phase: 'after-rest', errors: [...errors] };
    report.shots.push(afterEntry);
    if (errors.length) report.errors.push({ name: after.name, errors });
    if (!rested.restButtonVisible || rested.bridge.clock !== '21:00') {
      console.error('VALIDATION FAILED tavern-rest-night', rested);
      process.exitCode = 1;
    }
    if (
      after.bridge.clock !== '06:00' ||
      after.clockDom !== '06:00' ||
      after.hp !== after.hpMax ||
      after.mana !== after.manaMax ||
      after.gold !== before.gold ||
      !after.toast?.includes('wake at dawn')
    ) {
      console.error('VALIDATION FAILED after-rest-0600', afterEntry);
      process.exitCode = 1;
    }
    // Leave the tavern so the dawn town, HUD and clock are visible in the screenshot too.
    await page.evaluate(() => {
      const g = window.__game;
      g.townUi.close();
      const el = document.getElementById('clock');
      if (el) el.hidden = false;
    });
    await page.waitForTimeout(250);
    const afterTown = await snap(page, 'paket18-c3-after-rest-0600-town');
    const afterTownEntry = { ...afterTown, phase: 'after-rest-town', errors: [...errors] };
    report.shots.push(afterTownEntry);
    if (errors.length) report.errors.push({ name: afterTown.name, errors });
    if (afterTown.bridge.clock !== '06:00' || afterTown.townOpen) {
      console.error('VALIDATION FAILED after-rest-town', afterTownEntry);
      process.exitCode = 1;
    }
    await page.close();
  }
} finally {
  await browser.close();
}

writeFileSync('docs/screenshots/paket18-c3-probe.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (report.errors.length) process.exitCode = 1;
