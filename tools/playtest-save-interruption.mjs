import { preview } from 'vite';
import { chromium } from 'playwright';

const server = await preview({ build: { outDir: process.argv[2] ?? 'dist' }, preview: { host: '127.0.0.1', port: 5217, strictPort: true } });
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const base = 'http://127.0.0.1:5217/thornvael/';
  await page.goto(`${base}?mission=act1-world&campaign=town-thornwick&hero=warrior,m,medium&spawnX=14&spawnY=14&playtest=1`, { waitUntil: 'domcontentloaded' });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
  await page.waitForFunction(() => Boolean(window.__playtest?.snapshot?.()?.hero));
  for (let i = 0; i < 40; i++) {
    const overlay = page.locator('.gothic-dialogue-overlay:visible').first();
    if (!(await overlay.count())) break;
    await overlay.locator('button.commander-choice-btn:visible, button.gothic-continue-btn:visible').first().click();
    await page.waitForTimeout(300);
  }
  const hasAutosave = () => page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const request = indexedDB.open('thornvael');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    try {
      if (!db.objectStoreNames.contains('saves')) return false;
      return await new Promise((resolve, reject) => {
        const request = db.transaction('saves').objectStore('saves').get('auto');
        request.onsuccess = () => resolve(Boolean(request.result));
        request.onerror = () => reject(request.error);
      });
    } finally { db.close(); }
  });
  const deadline = Date.now() + 180000;
  while (!(await hasAutosave())) {
    if (Date.now() > deadline) throw Error('Autosave was not written');
    await page.waitForTimeout(3000);
  }
  const before = await page.evaluate(() => window.__playtest.snapshot().hero);
  await context.setOffline(true);
  await page.close();
  await context.setOffline(false);
  const resumed = await context.newPage();
  await resumed.goto(`${base}?load=auto&playtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await resumed.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
  try {
    await resumed.waitForFunction(() => Boolean(window.__playtest?.snapshot?.()?.hero));
  } catch (error) {
    console.error('Resume diagnostics', resumed.url(), (await resumed.locator('body').innerText()).slice(0, 900));
    throw error;
  }
  const after = await resumed.evaluate(() => window.__playtest.snapshot().hero);
  if (after.level !== before.level || after.cls !== before.cls) throw Error('Restored hero differs');
  console.log(JSON.stringify({ autosaveFound: true, resumedAfterOfflineTabClose: true, level: after.level, cls: after.cls }));
  await context.close();
} finally {
  await browser?.close();
  server.httpServer.close();
}
