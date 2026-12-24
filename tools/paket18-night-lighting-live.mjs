// Paket18 claim 2 live probe: night darkness, hero light curve, ambient warm tint on the built game.
// Run against a preview server: node tools/paket18-night-lighting-live.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';

const base = process.env.P18_URL ?? 'http://localhost:5299/thornvael/';
// Screenshot set (4): dawn, day, dusk (warm tint), night (torches + wide hero light).
const shotTimes = new Map([
  ['6', 'paket18-c2-dawn-0600'],
  ['12', 'paket18-c2-day-1200'],
  ['19', 'paket18-c2-dusk-1900'],
  ['21', 'paket18-c2-night-2100'],
]);
// Probe hours across the cycle (reuses the shot pages when present).
const probeHours = ['6', '7', '12', '17.5', '18.5', '19', '19.5', '20', '21'];
const outDir = 'docs/screenshots';
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome', headless: true });
const report = { base, shots: [], probes: [], errors: [] };
try {
  for (const hour of probeHours) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(`console: ${m.text()}`);
    });
    const url =
      `${base}?mission=act1-world&campaign=town-thornwick&spawnX=14&spawnY=14` +
      `&hero=warrior,m,medium&playtest=1&time=${hour}`;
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
    // Test-only reveal of #clock (same as claim 1; repo UI styles stay untouched).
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
    await page.waitForTimeout(350);
    const info = await page.evaluate(() => {
      const g = window.__game;
      const el = document.getElementById('clock');
      return {
        bridge: g.dayNight(),
        lighting: g.nightLighting ? g.nightLighting() : null,
        clockDom: el?.textContent ?? null,
        dayOffset: g.sim.dayOffset,
        tick: g.sim.tick,
        simDaylight: g.sim.daylight,
      };
    });
    const entry = { hour, url, ...info, errors };
    report.probes.push(entry);
    if (errors.length) report.errors.push({ hour, errors });

    const shotName = shotTimes.get(hour);
    if (shotName) {
      const path = `${outDir}/${shotName}.png`;
      await page.screenshot({ path });
      report.shots.push({ name: shotName, path, hour, ...info, errors });
    }
    await page.close();
  }
} finally {
  await browser.close();
}
writeFileSync('docs/screenshots/paket18-c2-probe.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report.shots, null, 2));

const checks = [];
for (const p of report.probes) {
  const L = p.lighting;
  const bridge = p.bridge;
  if (!L) {
    checks.push(`${p.hour}: missing nightLighting bridge`);
    continue;
  }
  if (p.simDaylight !== bridge.daylight || L.daylight !== bridge.daylight) {
    checks.push(`${p.hour}: daylight mismatch ${p.simDaylight}/${bridge.daylight}/${L.daylight}`);
  }
  if (!(bridge.daylight >= 75 && bridge.daylight <= 255)) checks.push(`${p.hour}: daylight out of range`);
  if (L.heroRadius < 96 || L.heroRadius > 195) checks.push(`${p.hour}: hero radius out of range ${L.heroRadius}`);
  if (L.heroIntensity < 0.4 || L.heroIntensity > 1) checks.push(`${p.hour}: hero intensity out of range ${L.heroIntensity}`);
  if (L.maxLights !== 18) checks.push(`${p.hour}: maxLights ${L.maxLights}`);
  if (p.clockDom !== bridge.clock) checks.push(`${p.hour}: clock DOM ${p.clockDom} != ${bridge.clock}`);
}
const byHour = Object.fromEntries(report.probes.map((p) => [p.hour, p]));
const expect = [
  ['12', 255, 120, 0.4],
  ['19', 175, 175, 0.8],
  ['21', 75, 195, 1.0],
];
for (const [h, daylight, radius, intensity] of expect) {
  const L = byHour[h]?.lighting;
  if (!L) {
    checks.push(`${h}: missing probe`);
    continue;
  }
  if (L.daylight !== daylight) checks.push(`${h}: daylight ${L.daylight} != ${daylight}`);
  if (L.heroRadius !== radius) checks.push(`${h}: heroRadius ${L.heroRadius} != ${radius}`);
  if (L.heroIntensity !== intensity) checks.push(`${h}: heroIntensity ${L.heroIntensity} != ${intensity}`);
}
const night = byHour['21']?.lighting;
const day = byHour['12']?.lighting;
if (night && day) {
  const luma = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
  if (!(luma(night.ambient) < luma(day.ambient) * 0.5)) checks.push('night ambient not darker than day');
  if (!(night.heroRadius > day.heroRadius)) checks.push('night hero radius not larger than day');
}
if (report.errors.length) checks.push(`page/console errors: ${JSON.stringify(report.errors)}`);
if (checks.length) {
  console.error('VALIDATION FAILED:', checks);
  process.exitCode = 1;
} else {
  console.log('VALIDATION OK');
}
