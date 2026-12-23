/**
 * Balance Package A live probe (real production build, preview server, full Chromium).
 * Usage: node tools/balance-a-live-probe.mjs --out D:/_tmp_balA_dist --port 5271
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
const outDir = opt('out', 'D:/_tmp_balA_dist');
const port = Number(opt('port', '5271'));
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

  // Stage a level-30 warrior with 2 ranks in a synergy-only node and 1 rank in Whirlwind.
  await page.evaluate(() => {
    const g = window.__game;
    g.sim.hero.level = 30;
    g.sim.hero.skillPoints = 10;
    g.sim.hero.classSkills = { war_ber_2: 2, war_ber_4: 1, war_ber_5: 1 };
  });
  await tap(page.locator('#btn-spells-hud'));
  await page.locator('#class-skills-modal .q149-skills-panel').waitFor({ state: 'visible', timeout: 30000 });
  await page.waitForTimeout(500);
  await shot('balance-a-skills-warrior.png');

  results.checks.skillsView = await page.evaluate(() => {
    const root = document.querySelector('#class-skills-modal');
    const nodes = [...root.querySelectorAll('.q149-node')];
    return {
      nodeCount: nodes.length,
      castableNotes: root.querySelectorAll('.q149-cast-note.castable').length,
      synergyOnlyNotes: [...root.querySelectorAll('.q149-cast-note')].filter((e) => /Synergy-only/.test(e.textContent || '')).length,
      synergyOnlyBadges: root.querySelectorAll('.q149-type-synergy-only').length,
      synergyOnlyCards: root.querySelectorAll('.q149-node.is-synergy-only').length,
      refundButtons: root.querySelectorAll('[data-refund-node]').length,
      refundLabels: [...root.querySelectorAll('[data-refund-node]')].map((b) => b.textContent?.trim()),
      points: root.querySelector('.q149-points')?.textContent?.trim() ?? null,
      sampleCastNote: root.querySelector('[data-skill-id="war_ber_4"] .q149-cast-note')?.textContent?.trim() ?? null,
      sampleSynergyNote: root.querySelector('[data-skill-id="war_ber_5"] .q149-cast-note')?.textContent?.trim() ?? null,
      sampleSynergyDesc: root.querySelector('[data-skill-id="war_ber_5"] .q149-desc')?.textContent?.trim() ?? null,
    };
  });

  // Refund the 2 ranks spent on synergy-only Executioner's Blow? Refund Cleaving Arc (war_ber_2).
  await tap(page.locator('#class-skills-modal [data-refund-node="war_ber_2"]'));
  await page.waitForTimeout(900);
  results.checks.afterRefund = await page.evaluate(() => {
    const g = window.__game;
    return {
      war_ber_2: g.sim.hero.classSkills?.war_ber_2 ?? null,
      war_ber_4: g.sim.hero.classSkills?.war_ber_4 ?? null,
      skillPoints: g.sim.hero.skillPoints ?? null,
      refundButtonsLeft: document.querySelectorAll('#class-skills-modal [data-refund-node]').length,
      pointsText: document.querySelector('#class-skills-modal .q149-points')?.textContent?.trim() ?? null,
    };
  });
  await shot('balance-a-skills-refund.png');
  await tap(page.locator('#class-skills-modal .q149-close-btn'));

  // Tooltips read runtime data: Healing 20-28, Healing Rain 12-18, Stone Curse 3s, Meditation 20.0s.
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
  results.checks.tooltipHealing = await readSpell(7, 'balance-a-tooltip-healing.png');
  results.checks.tooltipHealingRain = await readSpell(8, 'balance-a-tooltip-healing-rain.png');
  results.checks.tooltipStoneCurse = await readSpell(15, null);
  results.checks.tooltipMeditation = await readSpell(23, null);

  results.checks.errors = errors.length;
} catch (e) {
  results.failure = String(e && e.stack ? e.stack : e);
  await shot('balance-a-failure.png').catch(() => {});
} finally {
  writeFileSync('C:/Users/SD/AppData/Local/Temp/opencode/balance-a-live.json', JSON.stringify(results, null, 2));
  await browser.close().catch(() => {});
  await new Promise((resolve) => server.httpServer.close(resolve));
}
console.log(JSON.stringify(results, null, 2));
process.exit(results.failure || errors.length ? 1 : 0);
