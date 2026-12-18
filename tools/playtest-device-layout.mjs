import { preview } from 'vite';
import { chromium } from 'playwright';

const server = await preview({ build: { outDir: process.argv[2] ?? 'dist' }, preview: { host: '127.0.0.1', port: 5215, strictPort: true } });
let browser;
try {
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto('http://127.0.0.1:5215/thornvael/?mission=act1-world&campaign=town-thornwick&hero=warrior,m,medium&spawnX=14&spawnY=14&playtest=1', { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 240000 });
  await page.waitForFunction(() => Boolean(window.__playtest?.snapshot?.()?.hero));
  for (let i = 0; i < 40; i++) {
    const overlay = page.locator('.gothic-dialogue-overlay:visible').first();
    if (!(await overlay.count())) break;
    await overlay.locator('button.commander-choice-btn:visible, button.gothic-continue-btn:visible').first().click();
    await page.waitForTimeout(300);
  }
  await page.locator('#btn-inv').click();
  await page.getByTestId('hero-sheet').waitFor({ state: 'visible' });
  for (const [width, height] of [[1280, 720], [1920, 1080], [390, 844], [844, 390], [768, 1024]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(250);
    const layout = await page.evaluate(() => {
      const bounds = selector => {
        const el = document.querySelector(selector);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y, width: r.width, height: r.height, inViewport: r.width > 0 && r.height > 0 && r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight };
      };
      return { inventoryButton: bounds('#btn-inv'), sheet: bounds('[data-testid="hero-sheet"]'), packTitle: bounds('.hero-pack-panel h3') };
    });
    console.log(JSON.stringify({ width, height, ...layout }));
  }
} finally {
  await browser?.close();
  server.httpServer.close();
}
