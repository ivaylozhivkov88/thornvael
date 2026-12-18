import { preview } from 'vite';
import { chromium } from 'playwright';

// Run against a local production build in an isolated browser context.
const server = await preview({ build: { outDir: process.argv[2] ?? 'dist' }, preview: { host: '127.0.0.1', port: 5213, strictPort: true } });
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('http://127.0.0.1:5213/thornvael/?mission=act1-world&campaign=town-thornwick&hero=warrior,m,medium&spawnX=14&spawnY=14&playtest=1', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
  await page.waitForFunction(() => window.__playtest?.snapshot?.()?.hero, null, { timeout: 120000 });
  for (let i = 0; i < 40; i++) {
    const overlay = page.locator('.gothic-dialogue-overlay:visible').first();
    if (!(await overlay.count())) break;
    const next = overlay.locator('button.commander-choice-btn:visible, button.gothic-continue-btn:visible').first();
    if (!(await next.count())) throw Error('Dialogue has no visible continuation');
    await next.click();
    await page.waitForTimeout(300);
  }
  await page.locator('#btn-inv').click();
  const sheet = page.getByTestId('hero-sheet');
  await sheet.waitFor({ state: 'visible' });
  const slots = sheet.locator('button.hero-pack-slot');
  if (await slots.count() < 1) throw Error('Inventory has no occupied slots');
  const slot = slots.first();
  const name = await slot.getAttribute('aria-label');
  const contents = () => sheet.locator('button.hero-pack-slot').evaluateAll(elements => elements.map(el => [el.getAttribute('aria-label'), el.textContent]));
  const before = await contents();
  await slot.click();
  const drop = page.locator('[data-k="act-drop"]:visible, .btn-drop-hero:visible').first();
  await drop.waitFor({ state: 'visible' });
  await drop.click();
  await sheet.locator('[data-k="close-inv"]').click();
  await page.waitForTimeout(1200);
  await page.locator('#btn-inv').click();
  await sheet.waitFor({ state: 'visible' });
  const after = await contents();
  if (JSON.stringify(before) === JSON.stringify(after)) throw Error('Drop did not change inventory');
  if (errors.length) throw Error(`Page errors: ${errors.join('; ')}`);
  console.log(JSON.stringify({ inventoryOpened: true, selected: name, before, after, pageErrors: errors.length }));
} finally {
  await browser?.close();
  server.httpServer.close();
}
