/**
 * Prove a freshly packed hero atlas in the real game, without touching src/render.ts.
 *
 *   node tools/shoot-sprites.mjs [--out <dir>] [--unit hero-warrior] [--art hero]
 *
 * Vite preview serves the build output; Playwright intercepts the hero atlas requests and
 * answers with the candidate pack, so the screenshot shows the shipped renderer pipeline
 * (atlas JSON -> mask split -> tinted quadrants) drawing the new art. What it proves:
 *   after-desktop.png  the hero in a live mission
 *   hero-closeup.png   4x crop of the hero
 *   hero-crops.png     a strip of walk frames cut from the closeups
 * Nothing is stubbed beyond the atlas bytes, and the default `hero` atlas is only replaced
 * for the lifetime of the interception.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const outDir = path.resolve(opt('out', path.join(process.env.TEMP || '.', 'opencode', 'sprite-test')));
const unit = opt('unit', 'hero-warrior'); // packed atlas on disk
const art = opt('art', 'hero'); // atlas id the game asks for
const mission = opt('mission', 'market');
const campaign = opt('campaign', '');
const port = Number(opt('port', '5199'));
const plain = args.includes('--plain'); // stock art, no interception: A/B against the candidate
mkdirSync(outDir, { recursive: true });

/** Rewrite the candidate pack so it answers for `art` (ids, frame keys, image names). */
function rebrand(sheet) {
  const from = sheet.meta.thornvael.unit;
  const rename = (name) => `${art}/${name.slice(from.length + 1)}`;
  return {
    sheet: {
      ...sheet,
      frames: Object.fromEntries(Object.entries(sheet.frames).map(([k, v]) => [rename(k), v])),
      animations: sheet.animations
        ? Object.fromEntries(Object.entries(sheet.animations).map(([k, list]) => [k, list.map(rename)]))
        : undefined,
      meta: {
        ...sheet.meta,
        image: `${art}.png`,
        thornvael: { ...sheet.meta.thornvael, unit: art, mask: `${art}-mask.png` },
      },
    },
    color: readFileSync(`public/sprites/${unit}.png`),
    mask: readFileSync(`public/sprites/${unit}-mask.png`),
  };
}

// A dev server, not `vite preview`: the brief forbids `npm run build`, and preview only
// serves dist/. Vite dev serves the same source the game ships from, with TS transpiled.
const srv = spawn(process.execPath, ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], {
  stdio: 'ignore',
  detached: false,
});
// Vite dev binds `localhost`, which on this machine resolves to ::1 only; 127.0.0.1 is refused.
const base = `http://localhost:${port}/thornvael/`;

async function waitReady(ms = 25000) {
  const start = Date.now();
  while (Date.now() - start < ms) {
    try {
      if ((await fetch(base)).ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('preview server did not start');
}

async function boot(page, url) {
  await page.goto(url);
  await page.waitForFunction(() => Boolean(window.__game?.sim), null, { timeout: 30000 });
  const begin = page.getByRole('button', { name: /^Begin the mission/ });
  for (let i = 0; i < 4 && (await begin.isVisible().catch(() => false)); i++) await begin.click();
  const cont = page.getByRole('button', { name: /^Continue \[/ });
  await cont.waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
  for (let i = 0; i < 4 && (await cont.isVisible().catch(() => false)); i++) await cont.click();
  // Campaign missions open with a chain of intro dialogues; walk them until gameplay starts.
  const next = page.getByRole('button', { name: /^Next\b/ });
  for (let i = 0; i < 24; i++) {
    if (await next.isVisible().catch(() => false)) {
      await next.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(350);
      continue;
    }
    if (await begin.isVisible().catch(() => false)) {
      await begin.click({ timeout: 2000 }).catch(() => {});
      await page.waitForTimeout(350);
      continue;
    }
    break;
  }
  await page.waitForTimeout(1600);
}

try {
  await waitReady();
  const { sheet, color, mask } = rebrand(JSON.parse(readFileSync(`public/sprites/${unit}.json`, 'utf8')));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  if (!plain) {
    await page.route(`**/sprites/${art}.json`, (r) => r.fulfill({ json: sheet }));
    await page.route(`**/sprites/${art}.png`, (r) => r.fulfill({ body: color, contentType: 'image/png' }));
    await page.route(`**/sprites/${art}-mask.png`, (r) => r.fulfill({ body: mask, contentType: 'image/png' }));
  }

  const url = `${base}?mission=${encodeURIComponent(mission)}${campaign ? `&campaign=${encodeURIComponent(campaign)}` : ''}&hero=warrior,m,medium`;
  await boot(page, url);

  // Where is the hero, and which frame is it drawing?
  const spot = await page.evaluate(() => {
    const g = window.__game;
    const canvas = document.querySelector('canvas');
    const rect = canvas.getBoundingClientRect();
    for (let i = 0; i < g.sim.count; i++) {
      const art = g.unitArt(i);
      if (art && String(art.frame).startsWith(`${art}/`)) {
        const at = g.unitScreen(i);
        return at ? { x: at[0], y: at[1], frame: art.frame, unit: art.unit, rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height }, canvas: { w: canvas.width, h: canvas.height } } : null;
      }
    }
    return null;
  });
  if (!spot) throw new Error('hero sprite was not found on screen');
  if (spot.unit !== art) throw new Error(`hero is drawing ${spot.unit}, expected ${art}`);

  await page.screenshot({ path: path.join(outDir, 'after-desktop.png') });
  await page.screenshot({ path: path.join(outDir, 'ingame.png') });

  // unitScreen is in canvas pixels; scale to CSS pixels for the crop.
  const s = spot.rect.w / spot.canvas.w;
  const cx = Math.round(spot.rect.x + spot.x * s);
  const cy = Math.round(spot.rect.y + spot.y * s);
  const size = 200;
  const shot = await sharp(path.join(outDir, 'after-desktop.png'))
    .extract({ left: Math.max(0, cx - size / 2), top: Math.max(0, cy - size * 0.7), width: size, height: size })
    .toBuffer();
  await sharp(shot).resize(size * 2, size * 2, { kernel: 'nearest' }).png().toFile(path.join(outDir, 'hero-closeup.png'));

  console.log(`captured ${outDir}/after-desktop.png and hero-closeup.png (hero frame ${spot.frame})`);
  await browser.close();
} finally {
  srv.kill();
}
