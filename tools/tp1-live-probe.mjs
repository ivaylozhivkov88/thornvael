/**
 * TP1 Variant A live probe (real production build, vite preview :5293, full Chrome headless).
 * Town -> buy Scroll of Town Portal in the real shop UI -> travel to Blood at the Ford ->
 * press K (cast) -> town -> click HUD Return -> exact same tile in the field.
 * Usage: node tools/tp1-live-probe.mjs
 */
import { preview } from 'vite';
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const port = 5293;
const base = `http://127.0.0.1:${port}/thornvael/`;
const shotsDir = 'docs/screenshots';
mkdirSync(shotsDir, { recursive: true });
const results = { checks: {}, errors: [] };
const errors = results.errors;

const server = await preview({ build: { outDir: 'dist' }, preview: { host: '127.0.0.1', port, strictPort: true } });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--js-flags=--max-old-space-size=2048'],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const page = await context.newPage();
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`);
});
async function shot(name) {
  for (let i = 0; i < 3; i++) {
    try {
      await page.screenshot({ path: join(shotsDir, name), timeout: 20000 });
      return;
    } catch {
      await page.waitForTimeout(1000);
    }
  }
}
const heroState = () =>
  page.evaluate(() => {
    const g = window.__game;
    const h = g.sim.hero;
    const scrollId = g.itemDef ? 500 : 500;
    const st = g.sim;
    const hero = h
      ? {
          x: st.x[h.id] / 256,
          y: st.y[h.id] / 256,
          tileX: Math.floor(st.x[h.id] / 256),
          tileY: Math.floor(st.y[h.id] / 256),
          scrolls: h.inv.filter((s) => s.item === scrollId).reduce((n, s) => n + s.n, 0),
          gold: st.cb.gold[0] ?? 0,
        }
      : null;
    return {
      hero,
      url: location.search,
      townPanelVisible: (() => {
        const p = document.querySelector('[data-testid="town-panel"]');
        return Boolean(p && p.getClientRects().length > 0);
      })(),
      tpBtn: (() => {
        const b = document.getElementById('btn-town-portal');
        return b ? { hidden: b.hidden, label: document.getElementById('btn-town-portal-label')?.textContent, key: document.getElementById('btn-town-portal-key')?.textContent, title: b.title } : null;
      })(),
      toast: document.getElementById('toast')?.hidden ? '' : (document.getElementById('toast')?.textContent ?? ''),
    };
  });

try {
  await page.goto(`${base}?mission=market&campaign=town-thornwick&hero=warrior,m,medium`, {
    waitUntil: 'domcontentloaded',
    timeout: 120000,
  });
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 240000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
  await page.waitForTimeout(1500);
  // Dismiss any opening dialogue.
  for (let i = 0; i < 20; i++) {
    const dl = page.locator('#gothic-dialogue');
    if (!(await dl.isVisible().catch(() => false))) break;
    await page.keyboard.press('Space').catch(() => {});
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(500);
  results.checks.start = await heroState();

  // Put the hero at the shop door, then tap the shop building on the real canvas.
  const shop = await page.evaluate(() => {
    const g = window.__game;
    const t = g.sim.towns[0];
    return { door: t.door[1], centre: t.centre[1], name: t.def.name };
  });
  results.checks.shop = shop;
  let opened = false;
  for (const [dx, dy] of [[0, 0], [0, -24], [0, 24], [-24, 0], [24, 0], [0, -48], [0, 48], [-48, 0], [48, 0], [0, -72], [0, 72]]) {
    await page.evaluate(({ door }) => {
      const g = window.__game;
      g.sim.place(0, door[0], door[1]);
    }, shop);
    await page.waitForTimeout(250);
    const u = (await page.evaluate(() => window.__game.unitScreen(0))) ?? [640, 360];
    await page.mouse.click(u[0] + dx, u[1] + dy);
    await page.waitForTimeout(300);
    const vis = await page.locator('[data-testid="town-panel"]').isVisible().catch(() => false);
    if (vis) {
      opened = true;
      break;
    }
  }
  results.checks.shopOpenedByCanvasTap = opened;
  if (!opened) throw new Error('shop panel did not open from canvas tap');
  await page.waitForTimeout(600);

  const shelfCell = page.locator('[data-testid="town-panel"] [data-slot="2"]');
  await shelfCell.waitFor({ state: 'visible', timeout: 15000 });
  results.checks.shelfSlot2 = await shelfCell.evaluate((el) => ({
    item: el.getAttribute('data-item'),
    label: el.getAttribute('aria-label'),
    text: el.textContent?.replace(/\s+/g, ' ').trim(),
  }));
  // Select the scroll in the tray, screenshot the shop with the scroll + price.
  await shelfCell.click({ force: true });
  await page.waitForTimeout(300);
  await shot('tp1-shop-scroll.png');
  const dealBtn = page.locator('[data-testid="town-panel"] .deal-btn');
  results.checks.dealBefore = await dealBtn.evaluate((el) => ({ text: el.textContent?.trim(), disabled: el.disabled }));
  await dealBtn.click({ force: true });
  await page.waitForTimeout(600);
  results.checks.afterBuy = await heroState();
  await shot('tp1-shop-bought.png');
  // Leave the shop through its Leave button / Escape.
  await page.keyboard.press('Escape');
  await page.waitForTimeout(700);

  // Open the Waypoints modal and travel to Blood at the Ford (real UI).
  await page.locator('#btn-missions').click({ force: true });
  await page.waitForTimeout(600);
  const travelBtn = page.getByRole('button', { name: /Blood at the Ford/i }).first();
  await travelBtn.waitFor({ state: 'visible', timeout: 15000 });
  await travelBtn.click({ force: true });
  await page.waitForFunction(() => {
    const g = window.__game;
    const h = g.sim.hero;
    return location.search.includes('m01-blood-at-the-ford') && h && g.sim.x[h.id] > 40 * 256;
  }, null, { timeout: 30000 });
  await page.waitForTimeout(800);
  // Close any random road event popup, then walk a few tiles with a real canvas click so the
  // portal point is distinct from the mission spawn tile.
  const closeEvent = page.getByRole('button', { name: /^Close$/i }).first();
  if (await closeEvent.isVisible().catch(() => false)) {
    await closeEvent.click({ force: true });
    await page.waitForTimeout(400);
  }
  // Walk a few tiles with a real engine move order (same command a ground click sends) so the
  // portal point is distinct from the mission spawn tile at (66, 21).
  await page.evaluate(() => window.__game.queue({ type: 'move', ids: [0], x: 69.5, y: 23.5 }));
  await page
    .waitForFunction(() => {
      const g = window.__game;
      const h = g.sim.hero;
      return h && Math.floor(g.sim.x[h.id] / 256) !== 66;
    }, null, { timeout: 12000 })
    .catch(() => {});
  await page.waitForTimeout(1500);
  const closeEvent2 = page.getByRole('button', { name: /^Close$/i }).first();
  if (await closeEvent2.isVisible().catch(() => false)) {
    await closeEvent2.click({ force: true });
    await page.waitForTimeout(300);
  }
  results.checks.fieldBefore = await heroState();
  await shot('tp1-field-before.png');

  // Cast the Town Portal with the K key.
  await page.keyboard.press('k');
  const castToast = await page.evaluate(() => (document.getElementById('toast')?.hidden ? '' : (document.getElementById('toast')?.textContent ?? '')));
  await page.waitForFunction(() => {
    const g = window.__game;
    const h = g.sim.hero;
    return location.search.includes('town-thornwick') && h && Math.abs(g.sim.x[h.id] / 256 - 28.5) < 4;
  }, null, { timeout: 20000 });
  await page.waitForTimeout(800);
  results.checks.townAfterCast = await heroState();
  await shot('tp1-town-after.png');

  // Return through the open portal with the HUD button.
  const tpBtn = page.locator('#btn-town-portal');
  await tpBtn.waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForTimeout(400);
  await tpBtn.click({ force: true });
  await page.waitForFunction(() => {
    const g = window.__game;
    const h = g.sim.hero;
    return h && g.sim.x[h.id] > 40 * 256;
  }, null, { timeout: 20000 });
  await page.waitForTimeout(1000);
  results.checks.fieldReturned = await heroState();
  await shot('tp1-field-returned.png');

  const b = results.checks.fieldBefore.hero;
  const a = results.checks.fieldReturned.hero;
  results.checks.sameTile = Boolean(
    b && a && b.tileX === a.tileX && b.tileY === a.tileY && a.x === b.tileX + 0.5 && a.y === b.tileY + 0.5 && b.x !== 66.5,
  );
  results.checks.scrollBought = results.checks.afterBuy.hero.scrolls === 1;
  results.checks.goldSpent50 = results.checks.start.hero.gold - results.checks.afterBuy.hero.gold === 50;
  results.checks.scrollConsumedOnCast = results.checks.townAfterCast.hero.scrolls === 0;
  results.checks.returnedViaButtonVisible = results.checks.townAfterCast.tpBtn?.hidden === false && results.checks.townAfterCast.tpBtn?.label === 'Return';
  results.checks.toastNamesH = castToast.includes('[K]') || results.checks.townAfterCast.tpBtn?.title?.includes('[K]') === true;
  results.checks.backInTown = results.checks.townAfterCast.hero.tileX === 28 && results.checks.townAfterCast.hero.tileY === 22;
  results.ok =
    results.checks.shopOpenedByCanvasTap &&
    results.checks.shelfSlot2.item === '500' &&
    results.checks.scrollBought &&
    results.checks.goldSpent50 &&
    results.checks.scrollConsumedOnCast &&
    results.checks.backInTown &&
    results.checks.returnedViaButtonVisible &&
    results.checks.sameTile &&
    errors.length === 0;
} catch (e) {
  errors.push(`probe: ${e.message}`);
  results.failureState = await heroState().catch(() => null);
  results.ok = false;
  await shot('tp1-failure.png').catch(() => {});
} finally {
  writeFileSync('docs/tp1-live-report.json', JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
  await browser.close();
  await server.close();
}
process.exit(results.ok ? 0 : 1);
