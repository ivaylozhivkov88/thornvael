import { preview } from 'vite';
import { chromium, firefox, webkit } from 'playwright';

const server = await preview({ build: { outDir: process.argv[2] ?? 'dist' }, preview: { host: '127.0.0.1', port: 5216, strictPort: true } });
try {
  for (const [name, engine, options] of [
    ['chromium', chromium, {}], ['firefox', firefox, {}], ['webkit', webkit, {}],
    ['edge', chromium, { channel: 'msedge' }],
  ]) {
    let browser;
    try {
      browser = await engine.launch({ headless: true, timeout: 15000, ...options });
      const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      await page.goto('http://127.0.0.1:5216/thornvael/?mission=act1-world&campaign=town-thornwick&hero=warrior,m,medium&spawnX=14&spawnY=14&playtest=1', { waitUntil: 'domcontentloaded', timeout: 120000 });
      await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 120000 });
      await page.waitForFunction(() => Boolean(window.__playtest?.snapshot?.()?.hero), null, { timeout: 30000 });
      console.log(JSON.stringify({ name, loaded: true, errors }));
    } catch (error) {
      console.log(JSON.stringify({ name, loaded: false, error: String(error).slice(0, 1000) }));
    } finally {
      await browser?.close();
    }
  }
} finally {
  server.httpServer.close();
}
