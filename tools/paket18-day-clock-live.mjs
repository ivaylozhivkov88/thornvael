// Paket18 claim 1 live probe: 20-minute day + daylight curve on the built game.
// Run against a preview server: node tools/paket18-day-clock-live.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.env.P18_URL ?? 'http://localhost:5298/thornvael/';
const shots = [
  { name: 'paket18-c1-dawn-0600', time: '6', expectPhase: 'dawn' },
  { name: 'paket18-c1-day-1200', time: '12', expectPhase: 'day' },
  { name: 'paket18-c1-night-2100', time: '21', expectPhase: 'night' },
];
const outDir = 'docs/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { base, shots: [], errors: [] };
try {
  for (const shot of shots) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console: ${m.text()}`);
    });
    const url =
      `${base}?mission=act1-world&campaign=town-thornwick&spawnX=14&spawnY=14` +
      `&hero=warrior,m,medium&playtest=1&time=${shot.time}`;
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await page.waitForFunction(() => window.__game?.sim && typeof window.__game.dayNight === 'function', undefined, {
      timeout: 240000,
    });
    const loading = page.locator('#tv-loading-screen');
    if (await loading.count()) await loading.waitFor({ state: 'hidden', timeout: 240000 });
    for (let i = 0; i < 12; i++) {
      const overlay = page.locator('.gothic-dialogue-overlay:visible').first();
      if (!(await overlay.count())) break;
      const btn = overlay.locator('button.commander-choice-btn:visible, button.gothic-continue-btn:visible').first();
      if (!(await btn.count())) break;
      await btn.click();
      await page.waitForTimeout(120);
    }
    // Test-only reveal of the existing #clock span (repo UI styles stay untouched; #clock is
    // display:none in the current HUD and is shown here solely so the screenshot can show it).
    await page.addStyleTag({
      content:
        '#clock{display:inline-block !important;visibility:visible !important;' +
        'position:fixed !important;top:10px;right:16px;z-index:99999;padding:4px 10px;' +
        'background:rgba(8,10,14,.82);border:1px solid #8a6b3a;border-radius:6px;' +
        'color:#f0e2bd;font:600 16px/1.2 "Segoe UI",system-ui,sans-serif;}',
    });
    await page.evaluate(() => {
      const el = document.getElementById('clock');
      if (el) el.hidden = false;
    });
    await page.waitForTimeout(250);
    const info = await page.evaluate(() => {
      const g = window.__game;
      const el = document.getElementById('clock');
      const rect = el?.getBoundingClientRect();
      return {
        bridge: g.dayNight(),
        clockDom: el?.textContent ?? null,
        clockDisplay: el ? getComputedStyle(el).display : null,
        clockBox: rect ? { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) } : null,
        dayOffset: g.sim.dayOffset,
        tick: g.sim.tick,
        simDaylight: g.sim.daylight,
      };
    });
    const path = `${outDir}/${shot.name}.png`;
    await page.screenshot({ path });
    const entry = { name: shot.name, url, path, expectedPhase: shot.expectPhase, ...info, errors };
    report.shots.push(entry);
    if (errors.length) report.errors.push({ name: shot.name, errors });
    await page.close();
  }
} finally {
  await browser.close();
}
writeFileSync('docs/screenshots/paket18-c1-probe.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (report.errors.length) process.exitCode = 1;
for (const s of report.shots) {
  const okPhase = s.bridge.phase === s.expectedPhase;
  const okClock = s.clockDom === s.bridge.clock;
  const okLight = s.bridge.daylight === s.simDaylight && s.bridge.daylight >= 75 && s.bridge.daylight <= 255;
  if (!okPhase || !okClock || !okLight) {
    console.error(`VALIDATION FAILED for ${s.name}`, { okPhase, okClock, okLight });
    process.exitCode = 1;
  }
}
