/**
 * RDY8 live save/continue probe (real production build, preview server, full Chromium).
 * Usage: node tools/rdy8-live-probe.mjs --out dist-rdy8-after --tag after --port 5270
 */
import { preview } from 'vite';
import { chromium } from 'playwright';
import { appendFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const outDir = opt('out', 'dist');
const tag = opt('tag', 'after');
const port = Number(opt('port', '5270'));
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
const logStep = (m) => appendFileSync('C:/Users/SD/AppData/Local/Temp/opencode/rdy8-probe-steps.log', `${new Date().toISOString()} ${tag} ${m}\n`);
const results = { tag, outDir, checks: {}, errors, abortedRequests };

async function tap(loc) {
  try {
    await loc.click({ force: true, timeout: 15000 });
  } catch {
    await loc.evaluate((el) => el.click());
  }
}
function watch(p) {
  p.on('pageerror', (e) => errors.push(`pageerror: ${e.message} | ${(e.stack || '').split('\n').slice(0, 3).join(' <- ')}`));
  p.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  p.on('requestfailed', (r) => {
    if (r.failure()?.errorText !== 'net::ERR_ABORTED') abortedRequests.push(`${r.url()} ${r.failure()?.errorText}`);
  });
}
async function newPage() {
  const p = await context.newPage();
  watch(p);
  return p;
}
async function shot(p, name) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      await p.screenshot({ path: join(shotsDir, name), timeout: 20000 });
      return;
    } catch (e) {
      if (attempt === 2) errors.push(`screenshot ${name}: ${String(e).slice(0, 120)}`);
      await p.waitForTimeout(1200);
    }
  }
}
async function waitGameBoot(p) {
  await p.waitForFunction(() => Boolean(window.__game), null, { timeout: 240000 });
  await p.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
}
async function waitGame(p) {
  await waitGameBoot(p);
  await p.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 120000 });
}
async function finishDialogues(p, limit = 40) {
  const dialogue = p.locator('#gothic-dialogue');
  for (let i = 0; i < limit; i++) {
    if (!(await dialogue.isVisible().catch(() => false))) return;
    const btn = dialogue.locator('.gothic-continue-btn, .optional-choice-btn, .commander-choice-btn').first();
    if (await btn.isVisible().catch(() => false)) {
      await btn.evaluate((el) => el.click()).catch(() => {});
    } else {
      // advance with the same key the game listens to
      await p.keyboard.press('Space').catch(() => {});
    }
    await p.waitForTimeout(140);
  }
}
async function readHud(p) {
  return p.evaluate(() => ({
    name: document.getElementById('hud-hero-name')?.textContent ?? null,
    level: document.getElementById('hud-hero-lvl')?.textContent ?? null,
    dialogueOpen: !document.getElementById('gothic-dialogue')?.hidden,
  }));
}
async function gameInfo(p) {
  return p.evaluate(() => {
    const g = window.__game;
    return {
      url: location.href,
      heroName: g?.sim?.hero?.name ?? null,
      level: g?.sim?.hero?.level ?? null,
      gold: g?.sim?.cb?.gold?.[0] ?? null,
      tick: g?.sim?.tick ?? null,
      hudName: document.getElementById('hud-hero-name')?.textContent ?? null,
      hudLvl: document.getElementById('hud-hero-lvl')?.textContent ?? null,
    };
  });
}
async function storageSummary(p) {
  return p.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const r = indexedDB.open('thornvael', 1);
        r.onerror = () => reject(r.error);
        r.onsuccess = () => {
          const db = r.result;
          const names = [...db.objectStoreNames];
          if (!names.includes('saves')) {
            db.close();
            resolve({ keys: [], characters: [] });
            return;
          }
          const tx = db.transaction('saves', 'readonly');
          const store = tx.objectStore('saves');
          const keysR = store.getAllKeys();
          const valsR = store.getAll();
          tx.oncomplete = () => {
            const keys = keysR.result.map(String);
            const charsRaw = valsR.result[keys.indexOf('characters')];
            db.close();
            resolve({
              keys,
              characters: (charsRaw?.list ?? []).map((c) => ({ id: c.id, name: c.name, level: c.level, heroLevel: c.hero?.level ?? null })),
              activeChar: localStorage.getItem('thornvael.activeChar'),
            });
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
  );
}

async function createHeroViaUi(p, name, cls, sex, diff) {
  const single = p.getByRole('button', { name: 'Single Player', exact: true });
  await single.waitFor({ timeout: 60000 });
  await tap(single);
  await tap(p.getByRole('button', { name: 'Create New Hero', exact: true }));
  await p.locator('input[placeholder="Hero name"]').fill(name);
  await tap(p.getByRole('button', { name: 'Next', exact: true }));
  await tap(p.locator(`.sh-select-cls.${cls}`));
  await tap(p.locator(`.sh-select-sex.${sex === 'f' ? 'female' : 'male'}`));
  await tap(p.getByRole('button', { name: diff, exact: true }));
  await tap(p.getByRole('button', { name: 'BEGIN CAMPAIGN', exact: true }));
  // Story intro (if shown) ends with Skip; the next page is the campaign mission.
  const skip = p.getByRole('button', { name: /^Skip/ });
  await skip.waitFor({ timeout: 30000 });
  await tap(skip);
  await waitGameBoot(p);
}

async function selectHeroInShell(p, name) {
  await p.goto(`${base}?menu=hub`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.getByRole('button', { name: 'Change Hero', exact: true }).waitFor({ timeout: 60000 });
  await tap(p.getByRole('button', { name: 'Change Hero', exact: true }));
  await tap(p.getByRole('button', { name: new RegExp(name) }));
  await tap(p.getByRole('button', { name: 'OK', exact: true }));
  await p.getByRole('button', { name: 'Continue', exact: true }).waitFor({ timeout: 60000 });
}

let page;
try {
  logStep('start newPage');
  page = await newPage();
  logStep('goto base');
  await page.goto(`${base}`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  logStep('base loaded');

  // ---- Hero A (Mage, female, Hard) ----
  logStep('create A');
  await createHeroViaUi(page, 'Aveline', 'mage', 'f', 'Hard');
  logStep('created A');
  results.checks.introHudA = await readHud(page);
  await shot(page, `rdy8-${tag}-intro-dialogue.png`);
  await finishDialogues(page);
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 60000 });
  await page.evaluate(() => {
    const g = window.__game;
    g.sim.hero.level = 2;
    g.sim.cb.gold[0] = 111;
    g.sim.hero.xp = 0;
  });
  results.checks.autosaveA = await page.evaluate(() => window.__game.saveUi.autosave());
  await page.waitForTimeout(400);
  results.checks.afterAutosaveA = { info: await gameInfo(page), storage: await storageSummary(page) };
  await shot(page, `rdy8-${tag}-game-a.png`);
  logStep('autosaved A');

  // ---- Hero B (Warrior, male, Easy) through Change Hero -> Create New Hero ----
  logStep('B: goto hub');
  await page.goto(`${base}?menu=hub`, { waitUntil: 'domcontentloaded' });
  logStep('B: click Change Hero');
  await tap(page.getByRole('button', { name: 'Change Hero', exact: true }));
  logStep('B: click Create New Hero');
  await tap(page.getByRole('button', { name: 'Create New Hero', exact: true }));
  logStep('B: fill name');
  await page.locator('input[placeholder="Hero name"]').fill('Bram', { force: true });
  logStep('B: Next');
  await tap(page.getByRole('button', { name: 'Next', exact: true }));
  logStep('B: class');
  await tap(page.locator('.sh-select-cls.warrior'));
  logStep('B: sex');
  await tap(page.locator('.sh-select-sex.male'));
  logStep('B: diff');
  await tap(page.getByRole('button', { name: 'Easy', exact: true }));
  logStep('B: begin');
  await tap(page.getByRole('button', { name: 'BEGIN CAMPAIGN', exact: true }));
  logStep('B: began');
  await page.getByRole('button', { name: /^Skip/ }).waitFor({ timeout: 30000 });
  await tap(page.getByRole('button', { name: /^Skip/ }));
  await waitGameBoot(page);
  await finishDialogues(page);
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 60000 });
  await page.evaluate(() => {
    const g = window.__game;
    g.sim.hero.level = 3;
    g.sim.cb.gold[0] = 222;
  });
  results.checks.autosaveB = await page.evaluate(() => window.__game.saveUi.autosave());
  await page.waitForTimeout(400);
  results.checks.afterAutosaveB = { storage: await storageSummary(page) };

  // ---- Select A -> menu (list level) -> Continue ----
  logStep('created B');
  await selectHeroInShell(page, 'Aveline');
  logStep('selected A');
  results.checks.menuAfterSelectA = await page.locator('.sh-col').innerText();
  await shot(page, `rdy8-${tag}-select-a-menu.png`);
  const heroListText = await (async () => {
    await tap(page.getByRole('button', { name: 'Change Hero', exact: true }));
    const text = await page.locator('.sh-col:visible').last().innerText();
    await shot(page, `rdy8-${tag}-hero-select-list.png`);
    await tap(page.getByRole('button', { name: new RegExp('Aveline') }));
    await tap(page.getByRole('button', { name: 'OK', exact: true }));
    return text;
  })();
  results.checks.heroSelectList = heroListText;
  await tap(page.getByRole('button', { name: 'Continue', exact: true }));
  await waitGame(page);
  await page.waitForTimeout(800);
  logStep('continue A loaded');
  results.checks.continueA = await gameInfo(page);
  results.checks.continueAStorage = await storageSummary(page);
  await shot(page, `rdy8-${tag}-continue-a.png`);

  // ---- Saves dialog: list not empty + simulation paused ----
  await tap(page.locator('#btn-saves'));
  await page.locator('.sheet.saves').waitFor({ state: 'visible', timeout: 30000 });
  await page.waitForTimeout(400);
  logStep('saves dialog open');
  results.checks.savesDialogText = (await page.locator('.sheet.saves').innerText()).slice(0, 1200);
  results.checks.savesSlotCount = await page.locator('.sheet.saves .slot').count();
  const tick0 = await page.evaluate(() => window.__game.sim.tick);
  await page.waitForTimeout(1500);
  const tick1 = await page.evaluate(() => window.__game.sim.tick);
  results.checks.savesPause = { tick0, tick1, paused: tick0 === tick1 };
  await shot(page, `rdy8-${tag}-saves-dialog.png`);
  await tap(page.locator('.sheet.saves .sheet-head button'));
  await page.waitForTimeout(1200);
  const tick2 = await page.evaluate(() => window.__game.sim.tick);
  results.checks.savesResumeAfterClose = { tick1, tick2, resumed: tick2 > tick1 };

  // ---- Progress kept across tab close + Continue (autosave with fresh marker) ----
  await page.evaluate(() => {
    window.__game.sim.cb.gold[0] = 448;
    window.__game.sim.hero.level = 4;
  });
  results.checks.autosaveBeforeClose = await page.evaluate(() => window.__game.saveUi.autosave());
  await page.waitForTimeout(300);
  logStep('closing tab');
  await page.close();
  logStep('closed tab');
  page = await newPage();
  await page.goto(`${base}?menu=hub`, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: 'Continue', exact: true }).waitFor({ timeout: 60000 });
  results.checks.menuBeforeReopenContinue = (await page.locator('.sh-col').innerText()).slice(0, 700);
  await tap(page.getByRole('button', { name: 'Continue', exact: true }));
  await waitGame(page);
  await page.waitForTimeout(800);
  results.checks.reopenedContinue = await gameInfo(page);
  await shot(page, `rdy8-${tag}-reopened-continue.png`);

  // ---- Select B -> Continue loads B ----
  logStep('selecting B');
  await selectHeroInShell(page, 'Bram');
  logStep('selected B');
  results.checks.menuAfterSelectB = (await page.locator('.sh-col').innerText()).slice(0, 700);
  await tap(page.getByRole('button', { name: 'Continue', exact: true }));
  await waitGame(page);
  await page.waitForTimeout(800);
  logStep('continue B loaded');
  results.checks.continueB = await gameInfo(page);
  await shot(page, `rdy8-${tag}-continue-b.png`);
} catch (e) {
  results.failure = String(e && e.stack ? e.stack : e);
  if (page) await shot(page, `rdy8-${tag}-failure.png`).catch(() => {});
} finally {
  await context.close().catch(() => {});
  await browser.close().catch(() => {});
  server.httpServer.close();
  writeFileSync(`C:/Users/SD/AppData/Local/Temp/opencode/rdy8-live-${tag}.json`, JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
}

