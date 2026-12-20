import { chromium } from 'playwright';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const magic = process.argv.includes('--magic');
const out = `.planning/prop1-live/${magic ? 'magic-contexts' : 'melee-live'}`;
mkdirSync(out, { recursive: true });
const chrome = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright', 'chromium_headless_shell-1255', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const executablePath = process.env.PROP1_CHROMIUM ?? (existsSync(chrome) ? chrome : undefined);
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const url = process.env.PROP1_URL ?? 'http://localhost:5173/thornvael/';
const meleeNames = [
  'Rusty Sword', 'Iron Sword', 'Steel Sword', 'Knight Sword', 'Thorn Blade', 'Adamantium Needle',
  'Woodcutter Handaxe', 'Bearded Battleaxe', 'Tempered War Axe', 'Crescent Broadaxe', 'Berserker Decapitator',
  'Spiked Cudgel', 'Flanged Mace', 'Heavy Morningstar', 'Steel Warhammer', 'Obsidian Greatmaul',
  'Flint Stiletto', 'Steel Rondel', 'Duelist Poignard', 'Main-Gauche', 'Shadow Dirk', 'Two-Handed Claymore',
  'Bastard Greatsword', 'Flamberge', 'Executioner Blade', 'Dreadnought Zweihander',
  "Redmarsh Reaver's Cleaver", 'Cleaver of the Bog Troll', 'Crown-Forged Greatmaul',
  'Hammer of the Earth-Breaker', 'Obsidian Doom-Maul', 'Whispering Dirk of the Fen-Strider',
];
const names = magic ? Object.entries(JSON.parse(readFileSync('src/doll-layers.json', 'utf8'))['mage-m'])
  .filter(([key, layer]) => key.startsWith('weapon:') && layer.bodyCutFile)
  .map(([key]) => key.slice(7)) : meleeNames;
const gearContexts = process.argv.includes('--contexts') ? [
  [1, 10], [1, 11], [1, 12], [1, 13], [1, 76], [1, 117], [1, 118],
  [3, 19], [3, 20], [3, 21], [3, 78], [3, 131], [3, 132], [3, 133], [3, 134], [3, 135],
] : [[-1, -1]];
if (magic && process.argv.includes('--contexts')) {
  gearContexts.splice(0, gearContexts.length, [1,119], [1,120], [1,121], [1,122], [1,123], [3,19], [3,22], [3,23], [3,24], [3,78], [3,133], [3,134], [3,135], [3,136], [3,137]);
}
const results = [];

async function clearIntro(page) {
  await page.waitForFunction(() => window.__game?.sim?.hero, undefined, { timeout: 240000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
  for (let i = 0; i < 40; i++) {
    const overlay = page.locator('.gothic-dialogue-overlay:visible').first();
    if (!(await overlay.count())) break;
    await overlay.locator('button.commander-choice-btn:visible, button.gothic-continue-btn:visible').first().click();
    await page.waitForTimeout(300);
  }
}

async function capture(stack, file) {
  await stack.locator(magic ? 'img[src*="--fit--front.png"]' : 'img[src*="/melee-"]').waitFor();
  await stack.locator('img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
  await stack.page().waitForTimeout(650);
  await stack.screenshot({ path: `${out}/${file}.png` });
  return stack.locator('img').evaluateAll(imgs => imgs.map(img => img.getAttribute('src')));
}

try {
  for (const sex of ['m', 'f']) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(`${url}?mission=act1-world&campaign=town-thornwick&spawnX=14&spawnY=14&hero=${magic ? 'mage' : 'warrior'},${sex},medium&playtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await clearIntro(page);
    const weapons = await page.evaluate(names => {
      const sim = window.__game.sim;
      return names.map(name => ({ name, id: Array.from({ length: 1000 }, (_, i) => i).find(id => {
        const def = sim.getItemDef(id);
        return def?.name === name && Boolean(def.cls & (sim.hero.cls === 1 ? 2 : 1));
      }) }));
    }, names);
    const missing = weapons.filter(c => c.id === undefined);
    if (missing.length) console.log(JSON.stringify({ sex, missing }));
    const available = weapons.filter(c => c.id !== undefined);
    for (const [slot, gearId] of gearContexts) {
      const context = await page.evaluate(([slot, gearId]) => {
        const sim = window.__game.sim;
        const h = sim.hero;
        h.attr = h.attr.map(() => 100);
        h.eq[0] = h.eq[1] = h.eq[2] = h.eq[3] = h.eq[4] = -1;
        if (gearId < 0) return { valid: true, name: 'solo' };
        h.inv = [{ item: gearId, n: 1 }];
        sim.now({ type: 'hero', op: 'equip', item: gearId });
        return { valid: h.eq[slot] === gearId, name: sim.getItemDef(gearId)?.name };
      }, [slot, gearId]);
      if (!context.valid) {
        console.log(JSON.stringify({ sex, context, reason: 'not equipable' }));
        continue;
      }
      const inventory = new Map();
      for (const { id, name } of available) {
        const equipped = await page.evaluate(({ id, slot, gearId }) => {
          const sim = window.__game.sim;
          const h = sim.hero;
          h.eq[0] = -1;
          h.inv = [{ item: id, n: 1 }];
          sim.now({ type: 'hero', op: 'equip', item: id });
          return h.eq[0] === id && (gearId < 0 || h.eq[slot] === gearId);
        }, { id, slot, gearId });
        if (!equipped) throw Error(`${name}: normal equip failed in ${context.name}`);
        await page.locator('#btn-inv').click({ timeout: 5000 });
        const file = `${sex}-${id}-${gearId}-inventory`;
        inventory.set(id, await capture(page.locator('.doll-stack:visible').first(), file));
        await page.locator('[data-k="close-inv"]').click({ timeout: 5000 });
      }
      for (let start = 0; start < available.length; start += 8) {
        const batch = available.slice(start, start + 8);
        const entered = await page.evaluate(ids => {
          const { sim, townUi } = window.__game;
          const [x, y] = sim.towns[0].centre[1];
          sim.x[sim.hero.id] = x * 256;
          sim.y[sim.hero.id] = y * 256;
          sim.hero.eq[0] = -1;
          sim.town.stock[0].fill(-1);
          ids.forEach((id, i) => { sim.town.stock[0][i] = id; });
          sim.town.stockRolled = [true];
          return townUi.enter(0, 1);
        }, batch.map(item => item.id));
        if (!entered) throw Error('Could not enter the real shop');
        for (const [i, { id, name }] of batch.entries()) {
          const cell = page.locator(`.stock-panel .cell[data-slot="${i}"]`);
          const target = page.locator('.hero-portrait');
          const sourceBox = await cell.boundingBox();
          const targetBox = await target.boundingBox();
          if (!sourceBox || !targetBox) throw Error(`Missing shop cell/portrait for ${name}`);
          await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + sourceBox.height / 2);
          await page.mouse.down();
          await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, { steps: 12 });
          await page.mouse.up();
          await page.locator('.hero-portrait.trying').waitFor();
          await page.waitForTimeout(600);
          const file = `${sex}-${id}-${gearId}-shop`;
          const srcs = await capture(page.locator('.hero-portrait .doll-stack'), file);
          if (JSON.stringify(srcs) !== JSON.stringify(inventory.get(id))) throw Error(`Shop mismatch: ${name}: ${srcs}`);
          results.push({ sex, id, name, context: context.name, srcs, inventory: `${out}/${sex}-${id}-${gearId}-inventory.png`, shop: `${out}/${file}.png` });
        }
        await page.evaluate(() => window.__game.townUi.close());
      }
      console.log(JSON.stringify({ sex, context: context.name, items: available.length, errors }));
      writeFileSync(`${out}/matrix${gearContexts.length > 1 ? '-contexts' : ''}.json`, JSON.stringify(results, null, 2));
    }
    await page.close();
  }
} finally {
  await browser.close();
}
