import { preview } from 'vite';
import { chromium } from 'playwright';

const server = await preview({ build: { outDir: process.argv[2] ?? 'dist' }, preview: { host: '127.0.0.1', port: 5214, strictPort: true } });
let browser;
try {
  browser = await chromium.launch({ headless: true });
  for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 844 }]) {
    const page = await browser.newPage({ viewport });
    await page.goto('http://127.0.0.1:5214/thornvael/?mission=act1-world&campaign=town-thornwick&hero=warrior,m,medium&spawnX=14&spawnY=14&playtest=1', { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
    await page.waitForFunction(() => Boolean(window.__playtest?.snapshot?.()?.hero));
    for (let i = 0; i < 40; i++) {
      const overlay = page.locator('.gothic-dialogue-overlay:visible').first();
      if (!(await overlay.count())) break;
      await overlay.locator('button.commander-choice-btn:visible, button.gothic-continue-btn:visible').first().click();
      await page.waitForTimeout(300);
    }
    const timing = await page.evaluate(() => new Promise(resolve => {
      const samples = [];
      let last = performance.now();
      const frame = now => {
        samples.push(now - last);
        last = now;
        if (samples.length < 180) return requestAnimationFrame(frame);
        const sorted = [...samples].sort((a, b) => a - b);
        resolve({ frames: samples.length, meanMs: samples.reduce((a, b) => a + b, 0) / samples.length, p95Ms: sorted[Math.floor(sorted.length * .95)], maxMs: sorted.at(-1), heapBytes: performance.memory?.usedJSHeapSize ?? null });
      };
      requestAnimationFrame(frame);
    }));
    console.log(JSON.stringify({ viewport, ...timing }));
    await page.close();
  }
} finally {
  await browser?.close();
  server.httpServer.close();
}
