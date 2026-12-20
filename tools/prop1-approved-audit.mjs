import { chromium } from 'playwright';
import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = '.planning/prop1-live/approved';
mkdirSync(out, { recursive: true });
const installed = join(process.env.LOCALAPPDATA ?? '', 'ms-playwright', 'chromium_headless_shell-1255', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe');
const executablePath = process.env.PROP1_CHROMIUM ?? (existsSync(installed) ? installed : undefined);
const browser = await chromium.launch({ headless: true, ...(executablePath ? { executablePath } : {}) });
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${process.env.PROP1_URL ?? 'http://localhost:5173/thornvael/'}doll-test.html`);
  const catalog = await page.evaluate(() => Object.fromEntries(Object.keys(DATA.labels).map(slot => [slot, DATA.items[slot]])));
  const errors = [];
  const matrix = [];
  const comboSlot = ['--bow-combos', '--ranged-combos'].includes(process.argv[2]);
  const ranged = process.argv[2] === '--ranged-combos';
  const rope = process.argv[2] === '--rope-contexts';
  const melee = process.argv[2] === '--melee-combos';
  const magic = process.argv[2] === '--magic-combos';
  const equipment = process.argv[2] === '--equipment-combos';
  const shields = process.argv[2] === '--shield-combos';
  for (const body of ['warrior-m', 'warrior-f']) {
    await page.evaluate(body => select(body), body);
    const cases = comboSlot
      ? catalog.handweapon.filter(name => name.startsWith('bow-') || (ranged && name.startsWith('crossbow-'))).flatMap(name => [
          { handweapon: name },
          ...catalog.armor.map(armor => ({ handweapon: name, armor })),
          ...catalog.helm.map(helm => ({ handweapon: name, helm })),
          ...catalog.boots.map(boots => ({ handweapon: name, boots })),
        ])
      : rope ? catalog.handweapon.filter(name => name.startsWith('bow-') || name.startsWith('crossbow-')).map(handweapon => ({ handweapon, helm: 'helm--witchhat-rope' }))
      : melee || magic ? catalog.handweapon.filter(name => magic ? /^(staff|spear|wand)-/.test(name) : !name.startsWith('bow-') && !name.startsWith('crossbow-')).flatMap(name => [
          { handweapon: name },
          ...catalog.armor.map(armor => ({ handweapon: name, armor })),
          ...catalog.shield.map(shield => ({ handweapon: name, shield })),
        ])
      : shields ? [
          ...catalog.armor.flatMap(armor => catalog.shield.map(shield => ({ armor, shield }))),
          ...catalog.handweapon.filter(name => !name.startsWith('bow-') && !name.startsWith('crossbow-')).flatMap(handweapon => catalog.shield.map(shield => ({ handweapon, shield }))),
        ]
      : equipment ? catalog.armor.flatMap(armor => [
          { armor }, ...catalog.helm.map(helm => ({ armor, helm })), ...catalog.boots.map(boots => ({ armor, boots })),
          ...catalog.shield.map(shield => ({ armor, shield })),
        ])
      : Object.entries(catalog).flatMap(([slot, names]) => names.filter(name => !process.argv[2] || name.startsWith(process.argv[2])).map(name => ({ [slot]: name })));
    for (const outfit of cases) {
        const status = await page.evaluate(async ({ body, outfit }) => {
          for (const [slot, name] of Object.entries(outfit)) if (!piece(body, slot, name).length) return `${slot}:${name} absent from model`;
          state[body] = outfit;
          draw(body);
          const imgs = [...document.querySelectorAll(`.doll[data-body="${body}"] img`)];
          try { await Promise.all(imgs.map(img => img.decode())); }
          catch { return imgs.filter(img => !img.naturalWidth).map(img => img.src).join(','); }
          return 'ok';
        }, { body, outfit });
        const tag = Object.entries(outfit).map(([slot, name]) => `${slot}-${name}`).join('_');
        const path = `${out}/${body}-${tag}.png`;
        matrix.push({ body, outfit, load: status, path, visual: 'pending review' });
        if (status !== 'ok') { errors.push({ body, outfit, status }); continue; }
        await page.locator(`.doll[data-body="${body}"]`).screenshot({ path });
    }
  }
  writeFileSync(`${out}/${ranged ? 'ranged-combinations' : rope ? 'rope-combinations' : comboSlot ? 'bow-combinations' : melee ? 'melee-combinations' : magic ? 'magic-combinations' : shields ? 'shield-combinations' : equipment ? 'equipment-combinations' : 'items'}-matrix.json`, JSON.stringify(matrix, null, 2));
  console.log(JSON.stringify({ catalog, errors }, null, 2));
} finally {
  await browser.close();
}
