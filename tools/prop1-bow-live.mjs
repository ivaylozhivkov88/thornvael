import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const out = '.planning/prop1-live/bows';
mkdirSync(out, { recursive: true });
const installed = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright', 'chromium_headless_shell-1255', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const executablePath = process.env.PROP1_CHROMIUM ?? (existsSync(installed) ? installed : undefined);
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const url = process.env.PROP1_URL ?? 'http://localhost:5173/thornvael/';
try {
  for (const sex of ['m', 'f']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${url}?mission=act1-world&campaign=town-thornwick&spawnX=14&spawnY=14&hero=archer,${sex},medium&playtest=1`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__game?.sim?.hero, { timeout: 240000 });
    await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
    for (let i = 0; i < 40; i++) {
      const overlay = page.locator('.gothic-dialogue-overlay:visible').first();
      if (!(await overlay.count())) break;
      await overlay.locator('button.commander-choice-btn:visible, button.gothic-continue-btn:visible').first().click();
      await page.waitForTimeout(300);
    }
    const results = [];
    const cases = [[112, 'Ash Shortbow'], [113, 'Recurve Bow'], [114, 'Composite War Bow'], [116, 'Windpiercer Greatbow']];
    const longbow = await page.evaluate(() => {
      const sim = window.__game.sim;
      sim.step([{ type: 'reward', gold: 0, xp: 0, items: ['uniq-mirage-hunters-bow'] }]);
      return sim.hero.inv.find(entry => sim.getItemDef(entry.item)?.name === 'Salt-Mirage Longbow')?.item;
    });
    if (longbow === undefined) throw Error('Missing existing Salt-Mirage Longbow reward');
    cases.push([longbow, 'Salt-Mirage Longbow']);
    for (const [id, name] of cases) {
      const rule = await page.evaluate(id => {
        const sim = window.__game.sim;
        const h = sim.hero;
        h.attr = h.attr.map(() => 100);
        h.eq[0] = -1;
        h.eq[1] = 10;
        h.inv = [{ item: id, n: 1 }];
        sim.now({ type: 'hero', op: 'equip', item: id });
        const bowEquipped = h.eq[0] === id && h.eq[1] === -1 && h.inv.some(x => x.item === 10);
        sim.now({ type: 'hero', op: 'equip', item: 10 });
        const shieldEquipped = h.eq[1] === 10 && h.eq[0] === -1 && h.inv.some(x => x.item === id);
        sim.now({ type: 'hero', op: 'equip', item: id });
        return { bowEquipped, shieldEquipped, final: [...h.eq] };
      }, id);
      if (!rule.bowEquipped || !rule.shieldEquipped) throw Error(`${name} normal equip conflict failed: ${JSON.stringify(rule)}`);
      await page.locator('#btn-inv').click({ timeout: 5000 });
      const stack = page.locator('.doll-stack:visible').first();
      await stack.locator('img[src*="--front.png"]').waitFor();
      await stack.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
      await stack.screenshot({ path: `${out}/${sex}-${id}-inventory.png` });
      results.push({ name, srcs: await stack.locator('img').evaluateAll(imgs => imgs.map(img => img.getAttribute('src'))) });
      await page.locator('[data-k="close-inv"]').click({ timeout: 5000 });
    }
    const entered = await page.evaluate(ids => {
      const { sim, townUi } = window.__game;
      const [x, y] = sim.towns[0].centre[1];
      sim.x[sim.hero.id] = x * 256;
      sim.y[sim.hero.id] = y * 256;
      sim.hero.eq[0] = -1;
      sim.hero.eq[1] = 10; // Existing Wooden Buckler: the two-handed try-on must hide it.
      sim.town.stock[0].fill(-1);
      ids.forEach((id, i) => { sim.town.stock[0][i] = id; });
      sim.town.stockRolled = [true];
      return townUi.enter(0, 1);
    }, cases.map(([id]) => id));
    if (!entered) throw Error('Could not enter the real shop');
    for (const [i, [id, name]] of cases.entries()) {
      const cell = page.locator(`.stock-panel .cell[data-slot="${i}"]`);
      const target = page.locator('.hero-portrait');
      const start = await cell.boundingBox();
      const end = await target.boundingBox();
      if (!start || !end) throw Error(`Missing shop cell/portrait for ${name}`);
      await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
      await page.mouse.down();
      await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 12 });
      await page.mouse.up();
      await page.locator('.hero-portrait.trying').waitFor();
      const stack = page.locator('.hero-portrait .doll-stack');
      await stack.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
      await page.waitForTimeout(600);
      await stack.screenshot({ path: `${out}/${sex}-${id}-shop.png` });
      const srcs = await stack.locator('img').evaluateAll(imgs => imgs.map(img => img.getAttribute('src')));
      if (JSON.stringify(srcs) !== JSON.stringify(results[i].srcs)) throw Error(`Shop mismatch: ${name}: ${srcs}`);
    }
    console.log(JSON.stringify({ sex, results, shopTested: cases.length, errors }));
    await page.close();
  }
} finally {
  await browser.close();
}
