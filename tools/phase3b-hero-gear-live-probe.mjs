/**
 * Phase 3 part B live probe: hero 16-dir gear sheets (spear+shield, focus orb, helm+shield,
 * claymore attack) + Order of the Empty Helm faction emblem, served from a real production
 * build via vite preview in full Chrome (channel: chrome, headless), 1280x720, 0 errors.
 *
 * Usage: node tools/phase3b-hero-gear-live-probe.mjs --out D:/opencode/p3b-dist --port 5292
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { preview } from 'vite';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const outDir = opt('out', 'D:/opencode/p3b-dist');
const port = Number(opt('port', '5292'));
const shotsDir = opt('shots', 'docs/screenshots');
const jsonOut = opt('json', 'D:/opencode/p3b-live.json');
const base = `http://127.0.0.1:${port}/thornvael/`;
mkdirSync(shotsDir, { recursive: true });

const results = { outDir, base, chrome: null, scenarios: {}, shots: [], errors: [], aborted: [] };
const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port, strictPort: true } });
const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'],
});
results.chrome = browser.version();
const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const page = await context.newPage();
page.on('pageerror', (e) => results.errors.push(`pageerror: ${e.message}`));
page.on('console', (m) => {
  if (m.type() === 'error') results.errors.push(`console: ${m.text()}`);
  else if (m.type() === 'warning' && m.text().includes('hero16')) results.warns = [...(results.warns || []), m.text().slice(0, 300)];
});
page.on('requestfailed', (r) => { if (r.failure()?.errorText !== 'net::ERR_ABORTED') results.aborted.push(`${r.url()} ${r.failure()?.errorText}`); });

async function boot(url) {
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.__game?.sim), null, { timeout: 120000 });
  const begin = page.getByRole('button', { name: /^Begin the mission/ });
  const cont = page.getByRole('button', { name: /^Continue \[/ });
  const next = page.getByRole('button', { name: /^Next\b/ });
  for (let i = 0; i < 30; i++) {
    if (await begin.isVisible().catch(() => false)) { await begin.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(400); continue; }
    if (await cont.isVisible().catch(() => false)) { await cont.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(400); continue; }
    if (await next.isVisible().catch(() => false)) { await next.click({ timeout: 3000 }).catch(() => {}); await page.waitForTimeout(300); continue; }
    break;
  }
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 120000 }).catch(() => {});
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 60000 });
  await page.waitForTimeout(800);
}

async function heroSpot() {
  return page.evaluate(() => {
    const g = window.__game;
    const id = g.sim.hero.id;
    const canvas = document.querySelector('canvas');
    const rect = canvas.getBoundingClientRect();
    const at = g.unitScreen(id);
    const art = g.unitArt(id);
    return {
      id, at, rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
      canvas: { w: canvas.width, h: canvas.height },
      art: art?.hero16 ? { active: art.hero16.active, frame: art.hero16.frame, sectorName: art.hero16.sectorName, layers: art.hero16.layers } : art ? { frame: art.frame } : null,
    };
  });
}

async function shot(name, crop = true) {
  const full = join(shotsDir, `phase3b-${name}.png`);
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r(null)))));
  let buf = null;
  for (let attempt = 0; attempt < 4; attempt++) {
    buf = await page.screenshot({ path: full, timeout: 30000 });
    // Guard against a blank WebGL frame right after boot/navigation under swiftshader.
    const st = await sharp(buf).extract({ left: 400, top: 150, width: 480, height: 420 }).stats();
    const mean = st.channels.slice(0, 3).reduce((a, c) => a + c.mean, 0) / 3;
    if (mean > 25) break;
    await page.waitForTimeout(1400);
  }
  results.shots.push(`phase3b-${name}.png`);
  if (crop) {
    const spot = await heroSpot();
    if (spot.at) {
      // unitScreen returns CSS/viewport pixels (the view is 1280x720), so crop directly.
      const cx = Math.round(spot.at[0]);
      const cy = Math.round(spot.at[1]);
      const w = 170, h = 170;
      const left = Math.round(Math.max(0, Math.min(1280 - w, cx - w / 2)));
      const top = Math.round(Math.max(0, Math.min(720 - h, cy - h * 0.62)));
      const zoom = join(shotsDir, `phase3b-zoom-${name}.png`);
      await sharp(buf).extract({ left, top, width: w, height: h }).resize(w * 4, h * 4, { kernel: 'lanczos3' }).png().toFile(zoom);
      results.shots.push(`phase3b-zoom-${name}.png`);
    }
  }
}

const equip = (names, renameFirst = null) => page.evaluate(({ names, renameFirst }) => {
  const sim = window.__game.sim;
  const h = sim.hero;
  const findId = (name) => {
    for (let id = 0; id < 600; id++) {
      const d = sim.getItemDef(id);
      if (d && d.name === name) return id;
    }
    return -1;
  };
  const ids = [];
  for (const name of names) {
    const id = findId(name);
    if (id < 0) return { error: `missing item ${name}`, ids };
    ids.push(id);
  }
  if (renameFirst) {
    const d = sim.getItemDef(ids[0]);
    d.name = renameFirst;
  }
  h.attr = h.attr.map(() => 100);
  h.eq.fill(-1);
  h.inv = [];
  for (const id of ids) {
    h.inv.push({ item: id, n: 1 });
    sim.now({ type: 'hero', op: 'equip', item: id });
  }
  return { ids, names: ids.map((id) => sim.getItemDef(id)?.name), eq: [...h.eq] };
}, { names, renameFirst });

try {
  await boot(`${base}?mission=market&hero=warrior,m,medium`);

  // 1) Spear + shield + plate (paket13-019 single-spear fix, task 144)
  results.scenarios.spearEquip = await equip(['Rusty Sword', 'Iron Shield', 'Plate Armor'], 'Long Spear');
  await page.waitForTimeout(4500);
  results.scenarios.spear = await heroSpot();
  await shot('spear-shield', true);

  // 2) Helm + shield (Iron Helm 120 + Wooden Buckler 132, sword)
  results.scenarios.helmEquip = await equip(['Steel Sword', 'Wooden Buckler', 'Iron Helm', 'Plate Armor']);
  await page.waitForTimeout(4500);
  results.scenarios.helmShield = await heroSpot();
  await shot('helm-shield', true);

  // 3) Two-handed claymore + heavy armour (149 + 13-032/14-009), live attack frame
  results.scenarios.claymoreEquip = await equip(['Two-Handed Claymore', 'Gothic Full Plate']);
  await page.waitForTimeout(3500);
  results.scenarios.claymoreStand = await heroSpot();
  // Find a live enemy, stand next to it and order an attack; capture the claymore@attack sheet frame.
  const staged = await page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    const hid = sim.hero.id;
    let eid = -1;
    for (let i = 0; i < sim.count; i++) {
      if (sim.team[i] === 1 && sim.cb.hp[i] > 0 && sim.visible?.[i] !== false) { eid = i; break; }
    }
    if (eid < 0) return { error: 'no enemy' };
    // Tough dummy + zero damage so the swing frame is not covered by damage/loot text.
    sim.cb.hp[eid] = Math.max(sim.cb.hp[eid], 50000); sim.cb.stMask[eid] |= 64;
    if (sim.cb.min) sim.cb.min[hid] = 0;
    if (sim.cb.max) sim.cb.max[hid] = 0;
    if (typeof sim.place === 'function') sim.place(hid, (sim.x[eid] - 140) / 256, sim.y[eid] / 256); else { sim.x[hid] = sim.x[eid] - 140; sim.y[hid] = sim.y[eid]; }
    g.queue({ type: 'order', order: 'attack', ids: [hid], target: eid });
    return { hid, eid, hx: sim.x[hid], hy: sim.y[hid], ex: sim.x[eid], ey: sim.y[eid] };
  });
  results.scenarios.claymoreStage = staged;
  let attackSeen = null;
  const seenFrames = [];
  for (let i = 0; i < 220 && !attackSeen; i++) {
    const spot = await heroSpot();
    const frame = spot.art?.frame ?? '';
    if (frame && seenFrames[seenFrames.length - 1] !== frame) seenFrames.push(frame);
    if (frame.includes('claymore@attack')) {
      attackSeen = { ...spot, iter: i };
      await shot('claymore-attack', true);
      break;
    }
    if (i % 12 === 0 && staged.eid >= 0) {
      const pt = await page.evaluate((eid) => {
        const g = window.__game;
        const hid = g.sim.hero.id;
        g.sim.cb.hp[eid] = Math.max(g.sim.cb.hp[eid], 50000); g.sim.cb.stMask[eid] |= 64;
        return g.unitScreen(eid);
      }, staged.eid);
      if (pt) await page.mouse.click(pt[0], pt[1]);
    }
    await page.waitForTimeout(15);
  }
  results.scenarios.claymoreAttack = attackSeen;
  results.scenarios.claymoreFrames = seenFrames.slice(0, 40);
  if (!attackSeen) await shot('claymore-attack', true);

  // 4) Focus orb as shield-slot offhand: female mage, Willow Wand + Astral Sphere + Cloth Robe
  await page.goto(`${base}?mission=market&hero=mage,f,medium`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await boot(`${base}?mission=market&hero=mage,f,medium`);
  results.scenarios.focusEquip = await equip(['Willow Wand', 'Astral Sphere', 'Cloth Robe']);
  await page.waitForTimeout(4500);
  results.scenarios.focus = await heroSpot();
  await shot('focus-orb', true);
  results.scenarios.focusBlockRule = await page.evaluate(() => {
    const sim = window.__game.sim;
    const h = sim.hero;
    const before = [...h.eq];
    return { eq: before, shieldSlot: h.eq[1], defName: sim.getItemDef(h.eq[1])?.name ?? null };
  });

  // 5) Order of the Empty Helm faction in the wiki UI (emblem + text)
  await page.goto(`${base}wiki.html#/lore/fac-empty-helm`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => document.body.innerText.includes('Order of the Empty Helm'), null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(1000);
  const factionInfo = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')].map((im) => ({ src: im.getAttribute('src'), w: im.naturalWidth, h: im.naturalHeight, ok: im.complete && im.naturalWidth > 0 }));
    return { text: document.body.innerText.includes('Order of the Empty Helm'), hasEmblem: imgs.some((i) => (i.src || '').includes('faction-fac-empty-helm')), emblemImgs: imgs.filter((i) => (i.src || '').includes('faction-fac-empty-helm')), title: document.title };
  });
  results.scenarios.faction = factionInfo;
  await page.screenshot({ path: join(shotsDir, 'phase3b-empty-helm-faction.png'), timeout: 30000 });
  results.shots.push('phase3b-empty-helm-faction.png');
} catch (e) {
  results.errors.push(`probe: ${String(e?.stack || e).slice(0, 600)}`);
} finally {
  writeFileSync(jsonOut, JSON.stringify(results, null, 2));
  console.log(JSON.stringify({ errors: results.errors, aborted: results.aborted, shots: results.shots, scenarios: results.scenarios }, null, 1).slice(0, 9000));
  await browser.close();
  await server.close();
}



