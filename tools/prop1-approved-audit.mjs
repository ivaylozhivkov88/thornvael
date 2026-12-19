import { chromium } from 'playwright';
import { mkdirSync, existsSync } from 'node:fs';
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
  for (const body of ['warrior-m', 'warrior-f']) {
    await page.evaluate(body => select(body), body);
    for (const [slot, names] of Object.entries(catalog)) {
      for (const name of names) {
        if (process.argv[2] && !name.startsWith(process.argv[2])) continue;
        const status = await page.evaluate(async ({ body, slot, name }) => {
          if (!piece(body, slot, name).length) return 'absent from model';
          state[body] = { [slot]: name };
          draw(body);
          const imgs = [...document.querySelectorAll(`.doll[data-body="${body}"] img`)];
          try { await Promise.all(imgs.map(img => img.decode())); }
          catch { return imgs.filter(img => !img.naturalWidth).map(img => img.src).join(','); }
          return 'ok';
        }, { body, slot, name });
        if (status !== 'ok') { errors.push({ body, slot, name, status }); continue; }
        await page.locator(`.doll[data-body="${body}"]`).screenshot({ path: `${out}/${body}-${slot}-${name}.png` });
      }
    }
  }
  console.log(JSON.stringify({ catalog, errors }, null, 2));
} finally {
  await browser.close();
}
