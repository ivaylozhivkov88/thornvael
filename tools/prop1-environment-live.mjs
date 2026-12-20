import { preview } from 'vite';
import { chromium } from 'playwright';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = '.planning/prop1-live/environments';
mkdirSync(out, { recursive: true });
const chrome = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright', 'chromium_headless_shell-1255', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const executablePath = process.env.PROP1_CHROMIUM ?? (existsSync(chrome) ? chrome : undefined);
const server = await preview({ configFile: false, base: '/thornvael/', build: { outDir: 'dist-prop1-final' }, preview: { host: '127.0.0.1', port: 5232, strictPort: true } });
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
const results = [];
try {
  for (const [area, mission, role, gear, bounds] of [
    ['town', 'act1-world&campaign=town-thornwick&spawnX=14&spawnY=14', 'warrior', [1,10,15,21,26], [0,0,60,60]],
    ['ruin', 'act1-world&campaign=m03-nightfall-at-ravenwatch&spawnX=248&spawnY=424', 'archer', [112,21,27], [188,397,260,453]],
    ['cave', 'act1-world&campaign=m04-the-sunken-sanctum&spawnX=140&spawnY=430', 'mage', [5,119,18,23,142], [114,397,178,461]],
  ]) {
    for (const sex of ['m','f']) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(`http://127.0.0.1:5232/thornvael/?mission=${mission}&hero=${role},${sex},medium&playtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
      await page.waitForFunction(() => window.__game?.sim?.hero, undefined, { timeout: 240000 });
      await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
      for (let i=0;i<40;i++) {
        const overlay=page.locator('.gothic-dialogue-overlay:visible').first();
        if (!(await overlay.count())) break;
        await overlay.locator('button.commander-choice-btn:visible, button.gothic-continue-btn:visible').first().click();
        await page.waitForTimeout(300);
      }
      const equipped = await page.evaluate(ids => {
        const sim = window.__game.sim;
        sim.hero.attr = sim.hero.attr.map(() => 100);
        sim.hero.eq.fill(-1);
        for (const id of ids) {
          sim.hero.inv=[{item:id,n:1}];
          sim.now({type:'hero',op:'equip',item:id});
        }
        return ids.map(id=>({name:sim.getItemDef(id)?.name,equipped:sim.hero.eq.includes(id)}));
      }, gear);
      if (equipped.some(item=>!item.equipped)) throw Error(`${area}/${sex}: ${JSON.stringify(equipped)}`);
      const position = await page.evaluate(() => {
        const { sim } = window.__game;
        return [sim.x[sim.hero.id] / 256, sim.y[sim.hero.id] / 256];
      });
      if (!(position[0] >= bounds[0] && position[0] < bounds[2] && position[1] >= bounds[1] && position[1] < bounds[3])) {
        throw Error(`${area}/${sex}: expected zone, actual tile ${position}`);
      }
      const tag=`${area}-${sex}`;
      await page.screenshot({path:`${out}/${tag}.png`});
      await page.locator('#btn-inv').click({timeout:15000});
      const stack=page.locator('.doll-stack:visible').first();
      await stack.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
      await page.waitForTimeout(700);
      await page.screenshot({path:`${out}/${tag}-inventory.png`});
      const layers=await stack.locator('img').evaluateAll(imgs=>imgs.map(img=>({src:img.getAttribute('src'),filter:getComputedStyle(img).filter})));
      if (layers.some(layer=>layer.filter!=='none')) throw Error(`${tag}: unexpected filter`);
      results.push({area,sex,role,position,equipped,layers,errors});
      writeFileSync(`${out}/matrix.json`,JSON.stringify(results,null,2));
      console.log(JSON.stringify({area,sex,errors}));
      await page.close();
    }
  }
} finally {
  await browser.close();
  server.httpServer.close();
}
