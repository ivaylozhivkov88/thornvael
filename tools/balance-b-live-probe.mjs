/**
 * Balance Package B live probe (real production build, preview server, full Chromium).
 * Usage: node tools/balance-b-live-probe.mjs --out D:/opencode-tmp/balB-dist --port 5272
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
const outDir = opt('out', 'D:/opencode-tmp/balB-dist');
const port = Number(opt('port', '5272'));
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

const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port, strictPort: true } });
const exe = findChromium();
const browser = await chromium.launch({
  headless: true,
  ...(exe ? { executablePath: exe } : {}),
  args: exe && exe.endsWith('chrome.exe') ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage', '--js-flags=--max-old-space-size=2048'] : [],
});
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
const errors = [];
const abortedRequests = [];
const results = { outDir, checks: {}, errors, abortedRequests };

async function tap(loc) {
  try {
    await loc.click({ force: true, timeout: 15000 });
  } catch {
    await loc.evaluate((el) => el.click());
  }
}
const page = await context.newPage();
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message} | ${(e.stack || '').split('\n').slice(0, 3).join(' <- ')}`));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`console: ${m.text()}`);
});
page.on('requestfailed', (r) => {
  if (r.failure()?.errorText !== 'net::ERR_ABORTED') abortedRequests.push(`${r.url()} ${r.failure()?.errorText}`);
});
async function shot(name) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await page.screenshot({ path: join(shotsDir, name), timeout: 20000 });
      return;
    } catch (e) {
      if (attempt === 2) errors.push(`screenshot ${name}: ${String(e).slice(0, 120)}`);
      await page.waitForTimeout(1200);
    }
  }
}
async function waitGameBoot() {
  await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 240000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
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
  await waitGameBoot();
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 60000 });
  await page.waitForTimeout(500);

  // Stage a level-30 mage with Balance B passives: Searing Heat 5, Fieldcraft/Grave Poise ranks.
  await page.evaluate(() => {
    const g = window.__game;
    g.sim.hero.cls = 1;
    g.sim.hero.level = 30;
    g.sim.hero.skillPoints = 10;
    g.sim.hero.classSkills = { mag_pyr_1: 1, mag_pyr_3: 5 };
  });
  await tap(page.locator('#btn-spells-hud'));
  await page.locator('#class-skills-modal .q149-skills-panel').waitFor({ state: 'visible', timeout: 30000 });
  await page.waitForTimeout(500);
  await shot('balance-b-skills-mage.png');

  results.checks.skillsView = await page.evaluate(() => {
    const root = document.querySelector('#class-skills-modal');
    const card = root?.querySelector('[data-skill-id="mag_pyr_3"]');
    return {
      nodeCount: root?.querySelectorAll('.q149-node').length ?? 0,
      synergyText: root?.querySelector('[data-skill-id="mag_cry_2"] .q149-synergy')?.textContent?.trim() ?? null,
      searingDesc: card?.querySelector('.q149-desc')?.textContent?.trim() ?? null,
      searingRank: card?.getAttribute('data-rank') ?? null,
    };
  });
  await tap(page.locator('#class-skills-modal .q149-close-btn'));

  const readSpell = async (sid, shotName) => {
    await page.evaluate((id) => {
      window.__game.spellbook.open({ initialSpellId: id });
    }, sid);
    await page.waitForTimeout(350);
    const data = await page.evaluate(() => ({
      heading: document.querySelector('.dossier-spell-heading')?.textContent?.trim() ?? null,
      formula: document.querySelector('.effect-card-formula')?.textContent?.trim() ?? null,
      specs: [...document.querySelectorAll('.dossier-specs-grid .spec-card')].map((c) => c.textContent?.replace(/\s+/g, ' ').trim()),
    }));
    if (shotName) await shot(shotName);
    return data;
  };
  results.checks.tooltipIgnite = await readSpell(3, 'balance-b-tooltip-ignite.png');
  results.checks.tooltipIceStorm = await readSpell(5, 'balance-b-tooltip-ice-storm.png');
  results.checks.tooltipManaBurn = await readSpell(30, 'balance-b-tooltip-mana-burn.png');
  results.checks.tooltipHealingRain = await readSpell(8, 'balance-b-tooltip-healing-rain.png');
  results.checks.tooltipIronSkin = await readSpell(28, 'balance-b-tooltip-iron-skin.png');
  results.checks.tooltipTimeWarp = await readSpell(31, 'balance-b-tooltip-time-warp.png');
  results.checks.tooltipInferno = await readSpell(25, 'balance-b-tooltip-inferno.png');
  results.checks.tooltipThunderstorm = await readSpell(27, 'balance-b-tooltip-thunderstorm.png');

  results.checks.errors = errors.length;
} catch (e) {
  results.failure = String(e && e.stack ? e.stack : e);
  await shot('balance-b-failure.png').catch(() => {});
} finally {
  writeFileSync('C:/Users/SD/AppData/Local/Temp/opencode/balance-b-live.json', JSON.stringify(results, null, 2));
  await browser.close().catch(() => {});
  await new Promise((resolve) => server.httpServer.close(resolve));
}
console.log(JSON.stringify(results, null, 2));
process.exit(results.failure || errors.length ? 1 : 0);
