// Paperdoll fix A live probe: new hero starts dressed (starter tunic + boots), shop + inventory.
// Run against a local preview: PW_URL=http://localhost:5303/thornvael/ node tools/paperdoll-a-live.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.env.PW_URL ?? 'http://localhost:5303/thornvael/';
const outDir = 'docs/screenshots';
mkdirSync(outDir, { recursive: true });
const SHOP = 1;

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { base, shots: [], errors: [] };

async function boot(page, hero) {
  const url = `${base}?mission=market&campaign=town-thornwick&hero=${hero}&playtest=1&time=12`;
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
    return { hit: g.townTap(x, y), centre: c, town: t.def.name };
  }, role);
}

const gearInfo = (page, rootSel) =>
  page.evaluate((rootSel) => {
    const g = window.__game;
    const h = g.sim.hero;
    const root = document.querySelector(rootSel);
    const layers = root
      ? Array.from(root.querySelectorAll('.doll-layer')).map((el) => ({
          slot: el.getAttribute('data-layer'),
          src: el.getAttribute('src'),
        }))
      : [];
    return {
      eq: Array.from(h.eq),
      hero: { cls: h.cls, female: h.female },
      gold: g.sim.cb.gold[0],
      layers,
      armorLayers: layers.filter((l) => l.slot === '3'),
      bootsLayers: layers.filter((l) => l.slot === '4'),
      rootFound: Boolean(root),
    };
  }, rootSel);

const itemNames = (page) =>
  page.evaluate(async () => {
    const items = await fetch('/thornvael/data/items.json').then((r) => r.json());
    const order = items.items.map((it) => it.name);
    const g = window.__game;
    const h = g.sim.hero;
    return h.eq.map((id) => (id >= 0 ? order[id] ?? `#${id}` : null));
  });

try {
  for (const [hero, tag] of [
    ['warrior,m,medium', 'warrior'],
    ['mage,f,medium', 'mage'],
  ]) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console: ${m.text()}`);
    });
    const url = await boot(page, hero);
    const tap = await tapRole(page, SHOP);
    await page.locator('[data-testid="town-panel"]').waitFor({ state: 'visible', timeout: 15000 }).catch(() => undefined);
    await page.waitForTimeout(900);
    const shop = await gearInfo(page, '.hero-portrait');
    shop.names = await itemNames(page);
    const shopPath = `${outDir}/paperdoll-a-shop-${tag}.png`;
    await page.screenshot({ path: shopPath });
    report.shots.push({ tag, view: 'shop', path: shopPath, url, tap, ...shop, errors: [...errors] });

    // Close the town panel and open the hero sheet/inventory.
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    await page.evaluate(() => window.__game.heroUi?.close?.());
    const more = page.locator('.hud-more-btn');
    if (await more.isVisible().catch(() => false)) await more.click().catch(() => undefined);
    const btn = page.locator('#btn-inv');
    if (await btn.isVisible().catch(() => false)) await btn.click();
    else await page.evaluate(() => window.__game.heroUi?.toggleInventory?.());
    await page.waitForTimeout(800);
    const inv = await gearInfo(page, '#sheet .hero-figure');
    inv.names = await itemNames(page);
    const invPath = `${outDir}/paperdoll-a-inventory-${tag}.png`;
    await page.screenshot({ path: invPath });
    report.shots.push({ tag, view: 'inventory', path: invPath, url, ...inv, errors: [...errors] });

    if (errors.length) report.errors.push({ tag, errors });
    for (const s of report.shots.filter((x) => x.tag === tag)) {
      if (s.names[3] !== 'Padded Jerkin' || s.names[4] !== 'Sandals') {
        console.error('VALIDATION FAILED gear', tag, s.view, s.names);
        process.exitCode = 1;
      }
      if (!s.armorLayers.length || !s.bootsLayers.length) {
        console.error('VALIDATION FAILED layers', tag, s.view, s.layers);
        process.exitCode = 1;
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
  writeFileSync('docs/paperdoll-a-live-report.json', JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  if (report.errors.length) process.exitCode = 1;
}
