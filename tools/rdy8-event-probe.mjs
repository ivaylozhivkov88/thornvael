/**
 * RDY8 live probe: "A Moment on the Road" popup once per campaign + reload/resume never re-pays it.
 * Usage: node tools/rdy8-event-probe.mjs --out D:/rdy8-dist-after --port 5271
 */
import { preview } from 'vite';
import { chromium } from 'playwright';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const outDir = opt('out', 'D:/rdy8-dist-after');
const port = Number(opt('port', '5271'));
const base = `http://127.0.0.1:${port}/thornvael/`;
const shotsDir = 'docs/screenshots';
mkdirSync(shotsDir, { recursive: true });
function findChromium() {
  const home = join(homedir(), 'AppData', 'Local', 'ms-playwright');
  if (!existsSync(home)) return undefined;
  for (const dir of readdirSync(home).filter((n) => n.startsWith('chromium-')).sort().reverse()) {
    for (const sub of ['chrome-win64', 'chrome-win']) {
      const exe = join(home, dir, sub, 'chrome.exe');
      if (existsSync(exe)) return exe;
    }
  }
  return undefined;
}
const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port, strictPort: true } });
const exe = findChromium();
const browser = await chromium.launch({
  headless: true,
  ...(exe ? { executablePath: exe } : {}),
  args: exe && exe.endsWith('chrome.exe') ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--js-flags=--max-old-space-size=2048'] : [],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const errors = [];
const results = { checks: {}, errors };
const page = await context.newPage();
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
async function waitGame(p) {
  await p.waitForFunction(() => Boolean(window.__game), null, { timeout: 240000 });
  await p.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
  for (let i = 0; i < 40; i++) {
    const dialogue = p.locator('#gothic-dialogue');
    if (!(await dialogue.isVisible().catch(() => false))) break;
    const btn = dialogue.locator('.gothic-continue-btn, .optional-choice-btn, .commander-choice-btn').first();
    if (await btn.isVisible().catch(() => false)) await btn.evaluate((el) => el.click()).catch(() => {});
    else await p.keyboard.press('Space').catch(() => {});
    await p.waitForTimeout(140);
  }
  await p.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 120000 });
}
async function teleport(p, tx, ty) {
  await p.evaluate(([x, y]) => {
    const g = window.__game;
    const FP = 256;
    g.sim.x[0] = g.sim.tx[0] = g.sim.cb.px[0] = x * FP + 128;
    g.sim.y[0] = g.sim.ty[0] = g.sim.cb.py[0] = y * FP + 128;
    g.sim.stop(0);
  }, [tx, ty]);
}
async function panelTitle(p) {
  return p.evaluate(() => {
    const panel = document.getElementById('panel');
    return { hidden: panel?.hidden ?? true, title: document.getElementById('panel-title')?.textContent ?? '' };
  });
}
async function gold(p) {
  return p.evaluate(() => window.__game.sim.cb.gold[0]);
}
async function readAutoFlags(p) {
  return p.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const r = indexedDB.open('thornvael', 1);
        r.onsuccess = () => {
          const db = r.result;
          const tx = db.transaction('saves', 'readonly').objectStore('saves').get('auto');
          tx.onsuccess = () => {
            db.close();
            const s = tx.result;
            resolve({
              gold: s?.state?.snap?.cb?.gold?.[0] ?? null,
              flags: s?.state?.campaign?.progress?.flags ?? null,
              hasCampaign: Boolean(s?.state?.campaign),
            });
          };
          tx.onerror = () => reject(tx.error);
        };
        r.onerror = () => reject(r.error);
      }),
  );
}
try {
  await page.goto(`${base}?mission=act1-world&campaign=m01-blood-at-the-ford&hero=warrior,m,easy&spawnX=14&spawnY=14`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await waitGame(page);
  const g0 = await gold(page);
  await teleport(page, 100, 70); // zone m01-outskirts -> evt-outskirts-kiln-row
  await page.waitForFunction(() => document.getElementById('panel-title')?.textContent?.startsWith('A Moment on the Road: '), null, { timeout: 8000 });
  results.checks.firstPopup = await panelTitle(page);
  await page.screenshot({ path: join(shotsDir, 'rdy8-after-event-popup.png') });
  await page.locator('#panel-choices button').first().evaluate((el) => el.click());
  await page.waitForTimeout(300);
  const g1 = await gold(page);
  results.checks.goldBeforeAfterPopup = { before: g0, after: g1 };
  results.checks.autosaveAfterEvent = await page.evaluate(() => window.__game.saveUi.autosave());
  await page.waitForTimeout(300);
  results.checks.savedAfterEvent = await readAutoFlags(page);

  // Reload from the same autosave twice: no popup again, no second payment.
  await page.goto(`${base}?load=auto`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await waitGame(page);
  const gReload1 = await gold(page);
  await teleport(page, 100, 70);
  await page.waitForTimeout(2600);
  results.checks.afterReload1 = { gold: gReload1, panel: await panelTitle(page) };
  await page.goto(`${base}?load=auto`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await waitGame(page);
  const gReload2 = await gold(page);
  results.checks.afterReload2 = { gold: gReload2 };
  results.checks.resumeIdempotent = gReload1 === gReload2 && gReload1 === g1;
} catch (e) {
  results.failure = String(e?.stack ?? e);
  await page.screenshot({ path: join(shotsDir, 'rdy8-event-failure.png') }).catch(() => {});
} finally {
  await context.close().catch(() => {});
  await browser.close().catch(() => {});
  server.httpServer.close();
  writeFileSync('C:/Users/SD/AppData/Local/Temp/opencode/rdy8-event-after.json', JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
}
