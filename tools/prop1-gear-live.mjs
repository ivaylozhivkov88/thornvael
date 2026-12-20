import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = '.planning/prop1-live/gear-live';
mkdirSync(out, { recursive: true });
const chrome = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright', 'chromium_headless_shell-1255', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const executablePath = process.env.PROP1_CHROMIUM ?? (existsSync(chrome) ? chrome : undefined);
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const url = process.env.PROP1_URL ?? 'http://localhost:5173/thornvael/';
const rewards = readdirSync('public/data/content').filter(file => /^uniques.*\.json$/.test(file)).flatMap(file => {
  const data = JSON.parse(readFileSync(`public/data/content/${file}`, 'utf8'));
  return Array.isArray(data) ? data.map(item => ({ id: item.id, name: item.name, cls: item.cls ?? item.class })) : [];
});
const mode = process.argv.includes('--colors') ? 'colors' : process.argv.includes('--uniques') ? 'uniques' : process.argv.includes('--boots') ? 'boots' : process.argv.includes('--magic') ? 'magic' : 'base';
const selectArg = process.argv.find(arg => arg.startsWith('--select='));
const selectedNames = selectArg ? JSON.parse(readFileSync(selectArg.slice('--select='.length), 'utf8')) : null;
const label = process.argv.find(arg => arg.startsWith('--label='))?.slice('--label='.length) ?? mode;
const includeJewelry = process.argv.includes('--jewelry');
const magicNames = Object.entries(JSON.parse(readFileSync('src/doll-layers.json', 'utf8'))['warrior-m'])
  .filter(([key, layer]) => key.startsWith('weapon:') && /^(?:staff|spear|wand)-/.test(layer.file))
  .map(([key]) => key.slice(7));
const results = [];

async function capture(stack, file, allowBare = false) {
  await stack.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
  await stack.page().waitForTimeout(650);
  const filters = await stack.locator('img').evaluateAll(imgs => imgs.flatMap(img => {
    const active = [];
    for (let element = img; element; element = element.parentElement) {
      const filter = getComputedStyle(element).filter;
      if (filter !== 'none') active.push({ element: element.className, filter });
    }
    return active;
  }));
  if (filters.length) throw Error(`Color filter remains in ${file}: ${JSON.stringify(filters)}`);
  await stack.screenshot({ path: `${out}/${file}.png` });
  const sources = await stack.locator('img').evaluateAll(imgs => imgs.map(img => img.getAttribute('src')));
  if (sources.length < (allowBare ? 1 : 2)) throw Error(`Missing equipped image: ${file}`);
  if (allowBare && sources.length !== 1) throw Error(`Jewelry incorrectly paints a body layer: ${file}`);
  if (mode === 'boots' && sources.some(src => /(?:boots|shoes)-[^/]*--fit\.png$/.test(src))) {
    const original = sources.map(src => /(?:boots|shoes)-[^/]*--fit\.png$/.test(src) ? src.replace('--fit.png', '.png') : src);
    const change = async next => stack.locator('img').evaluateAll(async (imgs, paths) => {
      imgs.forEach((img, i) => { img.src = paths[i]; });
      await Promise.all(imgs.map(img => img.decode()));
    }, next);
    await change(original);
    await stack.screenshot({ path: `${out}/${file}-before.png` });
    await change(sources);
  }
  return sources;
}

try {
  for (const role of mode === 'boots' ? ['warrior', 'mage'] : ['warrior', 'mage', 'archer', 'necromancer']) {
    for (const sex of ['m', 'f']) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(`${url}?mission=act1-world&campaign=town-thornwick&spawnX=14&spawnY=14&hero=${role},${sex},medium&playtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
      await page.waitForFunction(() => window.__game?.sim?.hero, undefined, { timeout: 240000 });
      await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
      for (let i = 0; i < 40; i++) {
        const overlay = page.locator('.gothic-dialogue-overlay:visible').first();
        if (!(await overlay.count())) break;
        await overlay.locator('button.commander-choice-btn:visible, button.gothic-continue-btn:visible').first().click();
        await page.waitForTimeout(300);
      }
      const cases = await page.evaluate(({ mode, rewards, role, magicNames, selectedNames, includeJewelry }) => {
        const sim = window.__game.sim;
        const h = sim.hero;
        const cls = ['warrior', 'mage', 'archer', 'necromancer'].indexOf(role);
        const mask = (1 << cls) | (1 << (cls === 2 ? 0 : cls === 3 ? 1 : cls));
        const found = [];
        const take = (id, name) => {
          const d = sim.getItemDef(id);
          if (d?.kind === 0 && d.slot >= 0 && d.slot < (includeJewelry ? 7 : 5) && (d.cls & mask)) {
            if (selectedNames && !selectedNames.includes(name)) return;
            found.push({ id, name, slot: d.slot });
          }
        };
        if (mode !== 'uniques') {
          for (let id = 0; id < 1000; id++) {
            const d = sim.getItemDef(id);
            if (!d) continue;
            if (mode === 'boots' && d.slot !== 4) continue;
            if (mode === 'magic' && !magicNames.includes(d.name)) continue;
            if (mode === 'colors') {
              if (['Padded Jerkin', 'Swift Boots', 'Ash Shortbow'].includes(d.name)) take(id, d.name);
              continue;
            }
            if (role === 'archer' && !(d.cls & 4)) continue;
            if (role === 'necromancer' && !(d.cls & 8)) continue;
            if (role === 'mage' && d.cls === 3) continue;
            take(id, d.name);
          }
        } else {
          for (const reward of rewards) {
            if (selectedNames && !selectedNames.includes(reward.name)) continue;
            if (reward.cls && reward.cls !== role && !(role === 'warrior' && reward.cls === 'both')) continue;
            h.inv = [];
            sim.step([{ type: 'reward', gold: 0, xp: 0, items: [reward.id] }]);
            const match = h.inv.find(entry => sim.getItemDef(entry.item)?.name === reward.name);
            if (match) take(match.item, reward.name);
            else found.push({ name: reward.name, missing: true });
          }
        }
        return found;
      }, { mode, rewards, role, magicNames, selectedNames, includeJewelry });
      for (const c of cases.filter(c => c.missing)) results.push({ role, sex, ...c });
      for (const item of cases.filter(c => !c.missing)) {
        const equipped = await page.evaluate(({ id, slot }) => {
          const sim = window.__game.sim;
          const h = sim.hero;
          h.attr = h.attr.map(() => 100);
          h.eq.fill(-1);
          h.inv = [{ item: id, n: 1 }];
          sim.now({ type: 'hero', op: 'equip', item: id });
          return h.eq[slot] === id;
        }, item);
        if (!equipped) { results.push({ role, sex, ...item, equipFailed: true }); continue; }
        const tag = `${label}-${role}-${sex}-${item.id}`;
        await page.locator('#btn-inv').click({ timeout: 5000 });
        const inventory = await capture(page.locator('.doll-stack:visible').first(), `${tag}-inventory`, item.slot >= 5);
        await page.locator('[data-k="close-inv"]').click({ timeout: 5000 });
        const entered = await page.evaluate(id => {
          const { sim, townUi } = window.__game;
          const [x, y] = sim.towns[0].centre[1];
          sim.x[sim.hero.id] = x * 256;
          sim.y[sim.hero.id] = y * 256;
          sim.hero.eq.fill(-1);
          sim.town.stock[0].fill(-1);
          sim.town.stock[0][0] = id;
          sim.town.stockRolled = [true];
          return townUi.enter(0, 1);
        }, item.id);
        if (!entered) throw Error('Could not enter the real shop');
        const cell = page.locator('.stock-panel .cell[data-slot="0"]');
        const target = page.locator('.hero-portrait');
        const start = await cell.boundingBox();
        const end = await target.boundingBox();
        if (!start || !end) throw Error(`Missing shop cell/portrait for ${item.name}`);
        await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
        await page.mouse.down();
        await page.mouse.move(end.x + end.width / 2, end.y + end.height / 2, { steps: 12 });
        await page.mouse.up();
        await page.locator('.hero-portrait.trying').waitFor();
        const shop = await capture(page.locator('.hero-portrait .doll-stack'), `${tag}-shop`, item.slot >= 5);
        await page.evaluate(() => window.__game.townUi.close());
        const same = JSON.stringify(inventory) === JSON.stringify(shop);
        results.push({ role, sex, ...item, inventory, shop, same, tag });
        writeFileSync(`${out}/${label}.json`, JSON.stringify(results, null, 2));
      }
      console.log(JSON.stringify({ role, sex, tested: cases.length, errors }));
      await page.close();
    }
  }
} finally {
  await browser.close();
}
