/** Focused Phase 3A probes: variant NPCs close-up, tavern panel, clean boss special/attack/death. */
import { chromium } from 'playwright';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const base = 'http://localhost:5291/thornvael/';
const shots = 'docs/screenshots';
const report = { errors: { page: [], console: [] }, scenes: {} };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
const page = await ctx.newPage();
page.on('pageerror', (e) => report.errors.page.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') report.errors.console.push(m.text()); });
const shot = async (n) => { await page.screenshot({ path: `${shots}/${n}` }); report.scenes[`shot_${n}`] = true; };

async function dismiss() {
  for (let round = 0; round < 8; round++) {
    for (let i = 0; i < 24; i++) {
      const acted = await page.evaluate(() => {
        const d = document.querySelector('#gothic-dialogue');
        if (d && !d.hidden) {
          const c = d.querySelector('.optional-choice-btn, .commander-choice-btn');
          if (c) { c.click(); return 'choice'; }
          const b = d.querySelector('.gothic-continue-btn');
          if (b) { b.click(); return 'continue'; }
          return 'dialogue';
        }
        const p = document.querySelector('#panel');
        if (p && !p.hidden) {
          const b = p.querySelector('button:not([disabled])');
          if (b) { b.click(); return 'panel'; }
        }
        return '';
      });
      if (!acted) break;
      await page.waitForTimeout(140);
    }
    await page.waitForTimeout(350);
    const still = await page.evaluate(() => Boolean(document.querySelector('#gothic-dialogue:not([hidden])')));
    if (!still) return;
  }
}

async function open(mission) {
  await page.goto(`${base}?mission=${mission}&hero=warrior,m,medium&playtest=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 180000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 180000 }).catch(() => {});
  for (let i = 0; i < 90; i++) {
    await dismiss();
    if (await page.evaluate(() => Boolean(window.__game?.sim?.hero)).catch(() => false)) break;
    await page.waitForTimeout(200);
  }
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 30000 });
  await page.waitForTimeout(1500);
  // The arrival/briefing scene opens after the hero is created; keep dismissing until it settles.
  for (let i = 0; i < 14; i++) {
    await dismiss();
    await page.waitForTimeout(300);
  }
  await dismiss();
  if (!(await page.evaluate(() => window.__game.paused?.()))) { await page.keyboard.press('Pause'); await page.waitForTimeout(250); }
  if (!(await page.evaluate(() => window.__game.paused?.()))) { await page.mouse.click(640, 360); await page.keyboard.press('Pause'); await page.waitForTimeout(250); }
  await dismiss();
}

// ---- 1. Variant NPC close-up (Corporal Vane 30,22 and Tinker Pip 46,26) ----
try {
  await open('thornwick-market');
  await page.evaluate(() => {
    const g = window.__game; const sim = g.sim;
    sim.explored.fill(1); sim.visible.fill(1);
    sim.place(0, 38, 24);
    sim.cb.hpMax[0] = 9000; sim.cb.hp[0] = 9000;
    g.centerOn(38.3, 24.2);
  });
  await page.waitForTimeout(4500);
  await page.mouse.move(640, 360);
  await page.mouse.wheel(0, -600);
  await page.waitForTimeout(400);
  await page.evaluate(() => { window.__game.centerOn(38.3, 24.2); try { window.__game.step(2); } catch {} });
  await page.waitForTimeout(400);
  await shot('phase3a-town-vane-pip.png');
  // Close-up on Corporal Vane (task 096: torn insignia + single boot variant).
  await page.evaluate(() => {
    const g = window.__game; const sim = g.sim;
    sim.place(0, 30, 23);
    g.centerOn(30.2, 22.2);
    try { g.step(2); } catch {}
    g.centerOn(30.2, 22.2);
  });
  await page.waitForTimeout(500);
  await shot('phase3a-town-corporal-vane.png');
  report.scenes.variants = await page.evaluate(() => ({ loaded: window.__game.paket12Loaded(), zoom: window.__game.zoom() }));
} catch (e) { report.scenes.variantsError = String(e); }

// ---- 2. Tavern UI ----
try {
  await open('thornwick-market');
  await page.evaluate(() => {
    const g = window.__game; const sim = g.sim;
    const c = sim.towns[0].centre[0];
    sim.explored.fill(1); sim.visible.fill(1);
    sim.place(0, Math.floor(c[0]), Math.floor(c[1]) + 1);
    sim.cb.hpMax[0] = 9000; sim.cb.hp[0] = 9000;
    g.centerOn(c[0], c[1] - 0.2);
    try { g.step(1); } catch {}
    g.centerOn(c[0], c[1] - 0.2);
  });
  await page.waitForTimeout(500);
  if (await page.evaluate(() => window.__game.paused?.())) {
    await page.keyboard.press('Pause');
    await page.waitForTimeout(300);
  }
  // Real town-tap path (same helper the e2e spec uses): click the tavern tile.
  report.scenes.interact = await page.evaluate(() => {
    const g = window.__game; const sim = g.sim;
    const c = sim.towns[0].centre[0];
    const [x, y] = g.tile(c[0], c[1]);
    const ok = g.townTap(x, y);
    return { townTap: ok, inside: sim.town?.inside, pos: [x, y] };
  });
  await page.waitForTimeout(1400);
  report.scenes.tavernOpen = await page.locator('.merc-panel').count();
  if (!(await page.evaluate(() => window.__game.paused?.()))) {
    await page.keyboard.press('Pause');
    await page.waitForTimeout(300);
  }
  report.scenes.tavernOpen = await page.locator('.merc-panel').count();
  report.scenes.tavern = await page.evaluate(() => {
    const txt = document.body.innerText;
    const panel = document.querySelector('.merc-panel');
    const candidate = document.querySelector('.tavern-layout, .town-modal, .town-panel, .townui');
    return {
      inside: window.__game.sim.town?.inside,
      panelText: panel ? panel.innerText.replace(/\s+/g, ' ').slice(0, 500) : null,
      buttons: [...document.querySelectorAll('.merc-panel .items button')].map((b) => b.textContent?.trim()),
      heading: document.querySelector('.merc-panel h3')?.textContent ?? null,
      candidateClass: candidate?.className ?? null,
      draftedHit: ['Bram Tolliver', 'Sella Marrow', 'Odo Fenwick', 'Marta Quill', 'Henric Voss', 'Pella Rusk', 'Corvin Ash'].filter((n) => txt.includes(n)),
      snippet: txt.replace(/\s+/g, ' ').slice(0, 600),
    };
  });
  await shot('phase3a-tavern-mercs.png');
} catch (e) { report.scenes.tavernError = String(e); }

// ---- 3. Boss clean shots ----
try {
  await open('cinder-throne');
  const bossId = await page.evaluate(() => {
    const g = window.__game; const sim = g.sim;
    let id = -1;
    for (let i = 0; i < sim.count; i++) if (sim.cb.family[i] === 'ashkarath') { id = i; break; }
    if (id < 0) return id;
    const map = sim.map;
    const [bx, by] = g.posTiles(id);
    const bad = (tx, ty) => tx < 1 || ty < 1 || tx >= map.w - 1 || ty >= map.h - 1 || [1, 2, 7, 8].includes(map.terrain[ty * map.w + tx]) || (map.blocked && map.blocked[ty * map.w + tx]);
    let spot = [Math.round(bx) - 3, Math.round(by)];
    outer: for (const r of [3, 4, 2]) for (const [dx, dy] of [[-r, 0], [r, 0], [0, r], [0, -r], [-r, -1]]) if (!bad(Math.round(bx) + dx, Math.round(by) + dy)) { spot = [Math.round(bx) + dx, Math.round(by) + dy]; break outer; }
    sim.explored.fill(1); sim.visible.fill(1);
    sim.place(0, spot[0], spot[1]);
    sim.cb.hpMax[0] = 9000; sim.cb.hp[0] = 9000;
    sim.cb.hpMax[id] = 30000; sim.cb.hp[id] = 30000;
    g.centerOn(spot[0] + 1.2, spot[1] + 0.2);
    return id;
  });
  report.scenes.bossId = bossId;
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(300);
    try { await page.evaluate(() => window.__game.step(1)); } catch {}
    const a = await page.evaluate((id) => window.__game.unitArt(id), bossId);
    if (a?.kind === 'paket12-actor') { report.scenes.bossArt = a; break; }
  }
  // Zoom a touch and keep boss + hero centered.
  await page.mouse.move(640, 360);
  await page.mouse.wheel(0, -500);
  await page.waitForTimeout(250);
  // Deterministic tick stepping while paused: keep the hero alive each tick and catch
  // the attack and special (cast) clips on the live 16-dir boss sprite.
  let gotSpecial = false, gotAttack = false;
  const seen = new Set();
  const fullHero = () => { const g = window.__game; const sim = g.sim; sim.cb.hp[0] = sim.cb.hpMax[0]; };
  for (let n = 0; n < 160 && !(gotSpecial && gotAttack); n++) {
    const a = await page.evaluate((id) => {
      const g = window.__game; const sim = g.sim;
      sim.cb.hp[0] = sim.cb.hpMax[0];
      try { g.step(1); } catch {}
      sim.cb.hp[0] = sim.cb.hpMax[0];
      return window.__game.unitArt(id);
    }, bossId);
    await page.evaluate(() => { const sim = window.__game.sim; sim.cb.hp[0] = sim.cb.hpMax[0]; });
    if (a?.resolvedClip) seen.add(a.resolvedClip);
    if (!gotSpecial && a?.resolvedClip === 'special') {
      gotSpecial = true;
      await page.evaluate(() => { const g = window.__game; const [hx, hy] = g.posTiles(0); g.centerOn(hx + 1.6, hy - 0.6); });
      await page.waitForTimeout(220);
      report.scenes.bossSpecial = await page.evaluate((id) => window.__game.unitArt(id), bossId);
      await shot('phase3a-boss-ashkarath-special.png');
    } else if (!gotAttack && a?.resolvedClip === 'attack') {
      gotAttack = true;
      await page.waitForTimeout(120);
      report.scenes.bossAttack = await page.evaluate((id) => window.__game.unitArt(id), bossId);
      await shot('phase3a-boss-ashkarath-attack.png');
    }
  }
  report.scenes.bossClips = [...seen];
  // Death pose: keep the corpse visible (corp > 0) and drop the boss while paused.
  const deathStep = await page.evaluate((id) => {
    const g = window.__game; const sim = g.sim;
    sim.cb.hp[0] = sim.cb.hpMax[0];
    sim.cb.corp[id] = 200;
    sim.cb.hp[id] = 0;
    try { g.step(2); } catch {}
    sim.cb.hp[0] = sim.cb.hpMax[0];
    g.centerOn(g.posTiles(0)[0] + 1.4, g.posTiles(0)[1] - 0.4);
    return { corp: sim.cb.corp[id], heroHp: sim.cb.hp[0] };
  }, bossId);
  await page.waitForTimeout(450);
  report.scenes.bossDeath = { ...deathStep, art: await page.evaluate((id) => window.__game.unitArt(id), bossId) };
  await dismiss();
  await page.waitForTimeout(250);
  await page.evaluate(() => { const g = window.__game; g.centerOn(g.posTiles(0)[0] + 1.2, g.posTiles(0)[1] - 0.8); });
  await page.waitForTimeout(300);
  await shot('phase3a-boss-ashkarath-death.png');
} catch (e) { report.scenes.bossError = String(e); }

await browser.close();
writeFileSync('.planning/phase3a-probe2.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
