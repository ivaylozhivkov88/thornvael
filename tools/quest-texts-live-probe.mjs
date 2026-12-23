/**
 * Quest texts live probe (real production build, preview server, full Chromium).
 * Verifies the built game serves the sq62-sq65 reward items and boots clean.
 * Usage: node tools/quest-texts-live-probe.mjs --port 5274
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
const outDir = opt('out', 'dist');
const port = Number(opt('port', '5274'));
const base = `http://127.0.0.1:${port}/thornvael/`;
const shotsDir = 'docs/screenshots';
mkdirSync(shotsDir, { recursive: true });

function findChromium() {
  const home = join(homedir(), 'AppData', 'Local', 'ms-playwright');
  if (existsSync(home)) {
    for (const dir of readdirSync(home).filter((n) => n.startsWith('chromium-')).sort().reverse()) {
      const exe = join(home, dir, 'chrome-win64', 'chrome.exe');
      if (existsSync(exe)) return exe;
      const exe2 = join(home, dir, 'chrome-win', 'chrome.exe');
      if (existsSync(exe2)) return exe2;
    }
  }
  return undefined;
}

const EXPECTED = {
  'sq62-kiln-row-reliquary': 'uniq-briar-stalker-hood',
  'sq63-peat-cut-hounds': 'uniq-willow-snare-bow',
  'sq64-pilgrim-past-the-ford': 'uniq-ford-wader-greaves',
  'sq65-tithe-vault-seals': 'uniq-granary-tithe-seal',
};

const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port, strictPort: true } });
const exe = findChromium();
const browser = await chromium.launch({
  headless: true,
  ...(exe ? { executablePath: exe } : {}),
  args: exe && exe.endsWith('chrome.exe') ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--js-flags=--max-old-space-size=2048'] : [],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const errors = [];
const results = { outDir, checks: {}, errors };

async function tap(loc) {
  try {
    await loc.click({ force: true, timeout: 15000 });
  } catch {
    await loc.evaluate((el) => el.click());
  }
}
const page = await context.newPage();
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`);
});
async function shot(name) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.screenshot({ path: join(shotsDir, name), timeout: 20000 });
      return;
    } catch {
      await page.waitForTimeout(1200);
    }
  }
}
async function finishDialogues(limit = 40) {
  const dialogue = page.locator('#gothic-dialogue');
  for (let i = 0; i < limit; i++) {
    if (!(await dialogue.isVisible().catch(() => false))) return;
    const btn = dialogue.locator('.gothic-continue-btn, .optional-choice-btn, .commander-choice-btn').first();
    if (await btn.isVisible().catch(() => false)) await btn.evaluate((el) => el.click()).catch(() => {});
    else await page.keyboard.press('Space').catch(() => {});
    await page.waitForTimeout(140);
  }
}

try {
  await page.goto(`${base}?playtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  const startBtn = page.getByRole('button', { name: 'Start', exact: true });
  await startBtn.waitFor({ timeout: 60000 });
  await tap(startBtn);
  await page.waitForTimeout(1200);
  await finishDialogues();
  await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 240000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 60000 });
  await page.waitForTimeout(500);

  results.checks.servedRewards = await page.evaluate(async (expected) => {
    const r = await fetch('/thornvael/data/content/side-quests-3.json');
    const quests = await r.json();
    const out = {};
    for (const [id, item] of Object.entries(expected)) {
      const q = quests.find((x) => x.id === id);
      const terminal = (q?.steps ?? []).filter((s) => s.next === null);
      out[id] = {
        questReward: q?.reward?.item ?? null,
        terminal: terminal.map((s) => s.reward?.item ?? null),
        ok: q?.reward?.item === item && terminal.length > 0 && terminal.every((s) => s.reward?.item === item),
      };
    }
    return out;
  }, EXPECTED);

  await tap(page.locator('#btn-quest'));
  await page.waitForTimeout(600);
  results.checks.questPanelVisible = await page.evaluate(() => {
    const ids = ['#quest-modal', '#mission-modal', '#objectives-modal', '#quest-log-modal'];
    return ids.map((id) => ({ id, visible: Boolean(document.querySelector(id) && getComputedStyle(document.querySelector(id)).display !== 'none') }));
  });
  await shot('quest-texts-quest-log.png');
  results.checks.errors = errors.length;
} catch (e) {
  results.failure = String(e && e.stack ? e.stack : e);
  await shot('quest-texts-failure.png').catch(() => {});
} finally {
  writeFileSync('C:/Users/SD/AppData/Local/Temp/opencode/quest-texts-live.json', JSON.stringify(results, null, 2));
  await browser.close().catch(() => {});
  await new Promise((resolve) => server.httpServer.close(resolve));
}
console.log(JSON.stringify(results, null, 2));
process.exit(results.failure || errors.length ? 1 : 0);
