import { chromium } from 'playwright';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const crossbows = process.argv.includes('--crossbows');
const contexts = process.argv.includes('--contexts');
const out = crossbows ? '.planning/prop1-live/crossbows' : '.planning/prop1-live/bows';
mkdirSync(out, { recursive: true });
const installed = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright', 'chromium_headless_shell-1255', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const executablePath = process.env.PROP1_CHROMIUM ?? (existsSync(installed) ? installed : undefined);
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const url = process.env.PROP1_URL ?? 'http://localhost:5173/thornvael/';
async function capturePortrait(stack, file, name) {
  const images = stack.locator('img');
  await images.evaluateAll(nodes => Promise.all(nodes.map(img => img.decode())));
  await stack.screenshot({ path: `${out}/${file}.png` });
  if (contexts) return;
  const originalSources = await images.evaluateAll(nodes => nodes.map(img => img.getAttribute('src')));
  const baseline = originalSources.map(src => {
    let path = 'public/' + src.split('/thornvael/')[1];
    if (crossbows) {
      path = path.replace('_right_arm_crossbow_fit_cutout.png', '_right_arm_cutout.png').replace('--fit--', '--');
      if (name === 'Toll-Tower Prod') path = path.replace('crossbow-light-wood', 'crossbow-toll-tower-prod');
      if (name === 'Harborwall Winch-Arbalest') path = path.replace('crossbow-heavy-arbalest', 'crossbow-harborwall-winch-arbalest');
    }
    try {
      return `data:image/png;base64,${execFileSync('git', ['show', `86511f3c:${path}`], { maxBuffer: 8 * 1024 * 1024 }).toString('base64')}`;
    } catch { return src; }
  });
  await images.evaluateAll(async (nodes, sources) => {
    nodes.forEach((img, i) => { img.src = sources[i]; });
    await Promise.all(nodes.map(img => img.decode()));
  }, baseline);
  await stack.screenshot({ path: `${out}/${file}-before.png` });
  await images.evaluateAll(async (nodes, sources) => {
    nodes.forEach((img, i) => { img.src = sources[i]; });
    await Promise.all(nodes.map(img => img.decode()));
  }, originalSources);
}
try {
  for (const sex of process.argv.includes('--female-only') ? ['f'] : ['m', 'f']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${url}?mission=act1-world&campaign=town-thornwick&spawnX=14&spawnY=14&hero=archer,${sex},medium&playtest=1`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__game?.sim?.hero, undefined, { timeout: 240000 });
    await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
    for (let i = 0; i < 40; i++) {
      const overlay = page.locator('.gothic-dialogue-overlay:visible').first();
      if (!(await overlay.count())) break;
      await overlay.locator('button.commander-choice-btn:visible, button.gothic-continue-btn:visible').first().click();
      await page.waitForTimeout(300);
    }
    const cases = crossbows ? [[115, 'Heavy Arbalest']] : [[112, 'Ash Shortbow'], [113, 'Recurve Bow'], [114, 'Composite War Bow'], [116, 'Windpiercer Greatbow']];
    const rewards = crossbows ? [['uniq-tollkeeper-prod', 'Toll-Tower Prod'], ['uniq-harbor-winch-arbalest', 'Harborwall Winch-Arbalest']] : [['uniq-mirage-hunters-bow', 'Salt-Mirage Longbow']];
    const rewardCases = await page.evaluate(rewards => {
      const sim = window.__game.sim;
      return rewards.map(([reward, name]) => {
        sim.step([{ type: 'reward', gold: 0, xp: 0, items: [reward] }]);
        return [sim.hero.inv.find(entry => sim.getItemDef(entry.item)?.name === name)?.item, name];
      });
    }, rewards);
    for (const [id, name] of rewardCases) {
      if (id === undefined) throw Error(`Missing existing ${name} reward`);
      cases.push([id, name]);
    }
    const gearContexts = contexts ? [
      [2, 14], [2, 15], [2, 16], [2, 17], [2, 18], [2, 124], [2, 125], [2, 126], [2, 127], [2, 128], [2, 129], [2, 130],
      [3, 19], [3, 20], [3, 21], [3, 22], [3, 23], [3, 24], [3, 78], [3, 131], [3, 132], [3, 133], [3, 134], [3, 135], [3, 136], [3, 137],
      [4, 25], [4, 26], [4, 27], [4, 28], [4, 138], [4, 139], [4, 140], [4, 141], [4, 142], [4, 143],
    ] : [[-1, -1]];
    for (const [slot, gearId] of gearContexts) {
      const context = await page.evaluate(([slot, gearId]) => {
        const sim = window.__game.sim;
        const h = sim.hero;
        h.attr = h.attr.map(() => 100);
        h.eq[2] = h.eq[3] = h.eq[4] = -1;
        if (gearId < 0) return { valid: true, name: 'solo' };
        h.inv = [{ item: gearId, n: 1 }];
        sim.now({ type: 'hero', op: 'equip', item: gearId });
        return { valid: h.eq[slot] === gearId, name: sim.getItemDef(gearId)?.name };
      }, [slot, gearId]);
      if (!context.valid) {
        console.log(JSON.stringify({ sex, context, status: 'not equipable by archer' }));
        continue;
      }
      const tag = contexts ? `-context-${gearId}` : '';
      const results = [];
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
      await capturePortrait(stack, `${sex}-${id}-inventory${tag}`, name);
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
      await capturePortrait(stack, `${sex}-${id}-shop${tag}`, name);
      const srcs = await stack.locator('img').evaluateAll(imgs => imgs.map(img => img.getAttribute('src')));
      if (JSON.stringify(srcs) !== JSON.stringify(results[i].srcs)) throw Error(`Shop mismatch: ${name}: ${srcs}`);
    }
    console.log(JSON.stringify({ sex, context, results, shopTested: cases.length, errors }));
    if (contexts) await page.evaluate(() => window.__game.townUi.close());
    }
    await page.close();
  }
} finally {
  await browser.close();
}
