#!/usr/bin/env node
/**
 * Live check for A-06 on the stitched Act I world: start at m02, walk the hero onto
 * the authored door to m03 and report whether the game walks into m03 (unlocked) or
 * refuses with the mission-lock toast (m02 not completed yet).
 *
 *   node tools/verify-m02-m03.mjs --url http://127.0.0.1:5220/thornvael --mode unlocked
 *   node tools/verify-m02-m03.mjs --url http://127.0.0.1:5220/thornvael --mode gated
 *
 * `unlocked` seeds a campaign record where m01+m02 are completed; `gated` seeds one
 * where m02 is still open. The seed only writes campaign progress (IndexedDB), the
 * same place the game stores it; the hero still walks there with the real controls.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright';

const ROOT = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const args = {
  url: 'http://127.0.0.1:5220/thornvael',
  mode: 'unlocked',
  out: join(ROOT, '.planning', 'playtest', 'm02-m03'),
};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i];
  if (a === '--url') args.url = process.argv[++i];
  else if (a === '--mode') args.mode = process.argv[++i];
  else if (a === '--out') args.out = resolve(process.argv[++i]);
}
const M02 = 'm02-whispers-in-the-fen';
const M03 = 'm03-nightfall-at-ravenwatch';
const DOOR = { x: 270.5, y: 424.5 }; // m02 door to m03
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const progress = {
  difficulty: 1,
  unlocked: args.mode === 'gated' ? ['m01-blood-at-the-ford', M02] : ['m01-blood-at-the-ford', M02, M03],
  completed: args.mode === 'gated' ? ['m01-blood-at-the-ford'] : ['m01-blood-at-the-ford', M02],
  node: M02,
  townVisits: 0,
  waypoints: ['town-thornwick'],
  sessionSeed: 1234567,
  townPortal: null,
  flags: {},
  flagsV: 1,
};
const record = { v: 1, progress, hero: { cls: 0, female: false }, carry: null, last: null };

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('pageerror', (err) => console.log(`  pageerror: ${String(err).slice(0, 160)}`));

// Seed campaign progress where the game reads it (IndexedDB store `saves`, key `campaign`).
await page.goto(`${args.url}/?menu=hub&playtest=1`, { waitUntil: 'domcontentloaded', timeout: 60_000 });
await page.evaluate(async (rec) => {
  await new Promise((res, rej) => {
    const r = indexedDB.open('thornvael', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('saves');
    r.onsuccess = () => {
      const tx = r.result.transaction('saves', 'readwrite');
      tx.objectStore('saves').put(rec, 'campaign');
      tx.oncomplete = () => res();
      tx.onerror = () => rej(tx.error);
    };
    r.onerror = () => rej(r.error);
  });
}, record);

const url = `${args.url}/?mission=act1-world&campaign=${M02}&hero=warrior%2Cm%2Cmedium&playtest=1`;
console.log(`[${args.mode}] Opening ${url}`);
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60_000 });

let snap = null;
for (let i = 0; i < 90; i++) {
  snap = await page.evaluate(() => window.__playtest?.snapshot?.() ?? null);
  const next = page.getByRole('button', { name: /^(next|continue|begin|begin the mission|advance|start)/i }).first();
  const nextVisible = (await next.count()) > 0 && (await next.isVisible().catch(() => false));
  if (snap?.hero && !nextVisible) break;
  if (nextVisible) await next.click({ timeout: 1200 }).catch(() => {});
  else if (!snap?.hero) await page.keyboard.press('Space').catch(() => {});
  await sleep(500);
}
console.log(
  `[${args.mode}] booted: zone=${snap?.zone?.id ?? 'none'} hero=${snap?.hero ? `${Math.round(snap.hero.x)},${Math.round(snap.hero.y)}` : 'none'}`,
);
if (!snap?.hero) {
  await page.screenshot({ path: join(args.out, `${args.mode}-no-hero.png`) }).catch(() => {});
  await browser.close();
  process.exit(2);
}

const startUrl = page.url();
await page.evaluate(([x, y]) => window.__playtest?.moveTo?.(x, y), [DOOR.x, DOOR.y]);

let toast = '';
let reachedDoor = false;
let minDist = Number.POSITIVE_INFINITY;
const toasts = [];
for (let i = 0; i < 240; i++) {
  await sleep(500);
  const now = await page.evaluate(() => window.__playtest?.snapshot?.() ?? null);
  if (!now?.hero) break;
  const d = Math.hypot(now.hero.x - DOOR.x, now.hero.y - DOOR.y);
  minDist = Math.min(minDist, d);
  reachedDoor = reachedDoor || d < 2;
  const t = await page.evaluate(() => {
    const el = document.getElementById('toast');
    return el && !el.hidden ? (el.textContent?.trim() ?? '') : '';
  });
  if (t && t !== toast) {
    toast = t;
    toasts.push(t);
  }
  if (page.url() !== startUrl) break;
  if (i % 10 === 0) console.log(`  walk: ${Math.round(now.hero.x)},${Math.round(now.hero.y)} (${Math.round(d)}t to door)`);
  // Re-issue every second: combat or a blocked step cancels the old order.
  if (i % 2 === 0) await page.evaluate(([x, y]) => window.__playtest?.moveTo?.(x, y), [DOOR.x, DOOR.y]);
}

await sleep(2000);
const endUrl = page.url();
const q = new URL(endUrl);
const result = {
  mode: args.mode,
  startUrl,
  endUrl,
  reachedDoor,
  minDist: Math.round(minDist),
  toast,
  toasts,
  campaign: q.searchParams.get('campaign'),
  navigatedToM03: q.searchParams.get('campaign') === M03,
  gated: toasts.some((s) => /unlock/i.test(s)),
};
mkdirSync(args.out, { recursive: true });
writeFileSync(join(args.out, `${args.mode}-result.json`), `${JSON.stringify(result, null, 2)}\n`);
await page.screenshot({ path: join(args.out, `${args.mode}-after.png`) }).catch(() => {});
console.log(JSON.stringify(result, null, 2));
await browser.close();
