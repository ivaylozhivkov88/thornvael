/**
 * Phase 3A live verification: 16-dir paket12 actors in the running game.
 * Captures town NPCs (16-dir sheets + variant field NPCs), the tavern mercenary
 * roster (24 drafted names), the Ashkarath boss fight (special/attack/death) and a
 * bog-leech/cultist-warden pack.
 * Run: node tools/phase3a-live.mjs --url=http://localhost:5291/thornvael/ --shots=docs/screenshots
 */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const arg = (name, fallback) => {
  const hit = process.argv.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const base = arg('url', 'http://localhost:5291/thornvael/');
const shotsDir = arg('shots', 'docs/screenshots');
const reportFile = arg('report', '.planning/phase3a-live.json');
mkdirSync(shotsDir, { recursive: true });

const report = { startedAt: new Date().toISOString(), scenes: {}, errors: { page: [], console: [] }, shots: [] };
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, serviceWorkers: 'block' });
const page = await ctx.newPage();
page.on('pageerror', (e) => report.errors.page.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') report.errors.console.push(m.text()); });

const shot = async (name) => {
  await page.screenshot({ path: join(shotsDir, name) });
  if (!report.shots.includes(name)) report.shots.push(name);
};

const dismissDialogue = async () => {
  for (let i = 0; i < 40; i++) {
    const dlg = page.locator('#gothic-dialogue:not([hidden])');
    if (await dlg.count().catch(() => 0)) {
      const choice = page.locator('#gothic-dialogue .optional-choice-btn:visible, #gothic-dialogue .commander-choice-btn:visible').first();
      if (await choice.count().catch(() => 0)) await choice.click({ timeout: 800 }).catch(() => {});
      else {
        const cont = page.locator('#gothic-dialogue .gothic-continue-btn:visible').first();
        if (await cont.count().catch(() => 0)) await cont.click({ timeout: 800, force: true }).catch(() => {});
        else await page.keyboard.press('Space').catch(() => {});
      }
      await page.waitForTimeout(120);
      continue;
    }
    const panel = page.locator('#panel:visible');
    if (await panel.count().catch(() => 0)) {
      const btn = page.locator('#panel:visible button:visible').first();
      if (await btn.count().catch(() => 0)) await btn.click({ timeout: 800 }).catch(() => {});
      await page.waitForTimeout(100);
      continue;
    }
    break;
  }
};

async function openMission(mission, hero = 'warrior,m,medium') {
  const url = `${base}?mission=${mission}&hero=${hero}&playtest=1`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForFunction(() => Boolean(window.__game), null, { timeout: 180000 });
  await page.locator('#tv-loading-screen').waitFor({ state: 'hidden', timeout: 180000 }).catch(() => {});
  for (let i = 0; i < 80; i++) {
    await dismissDialogue();
    if (await page.evaluate(() => Boolean(window.__game?.sim?.hero)).catch(() => false)) break;
    await page.waitForTimeout(200);
  }
  await page.waitForFunction(() => Boolean(window.__game?.sim?.hero), null, { timeout: 30000 });
  await page.waitForTimeout(900);
  for (let i = 0; i < 12; i++) {
    await dismissDialogue();
    const st = await page.evaluate(() => ({ dlg: document.querySelector('#gothic-dialogue:not([hidden])') !== null, paused: window.__game.paused?.() }));
    if (!st.dlg) break;
    await page.keyboard.press('Space');
    await page.waitForTimeout(160);
  }
  const paused = await page.evaluate(() => window.__game.paused?.());
  if (!paused) {
    await page.keyboard.press('Pause');
    await page.waitForTimeout(250);
    if (!(await page.evaluate(() => window.__game.paused?.()))) {
      await page.mouse.click(640, 360);
      await page.keyboard.press('Pause');
      await page.waitForTimeout(250);
    }
  }
  await dismissDialogue();
}

const revealAt = (x, y) => page.evaluate(([tx, ty]) => {
  const g = window.__game;
  const sim = g.sim;
  const map = sim.map;
  // Reveal the full town/zone plus the surrounding region so the fog never dims the shot.
  try {
    sim.explored?.fill(1);
    sim.visible?.fill(1);
  } catch {}
  const w = map.w, h = map.h;
  for (let yy = Math.max(0, ty - 12); yy <= Math.min(h - 1, ty + 12); yy++) {
    for (let xx = Math.max(0, tx - 18); xx <= Math.min(w - 1, tx + 18); xx++) {
      const k = yy * w + xx;
      if (sim.explored) sim.explored[k] = 1;
      if (sim.visible) sim.visible[k] = 1;
    }
  }
  sim.place(0, tx, ty);
  sim.cb.hpMax[0] = Math.max(sim.cb.hpMax[0], 9000);
  sim.cb.hp[0] = sim.cb.hpMax[0];
  g.centerOn(tx + 0.5, ty + 0.5);
  // A paused step settles the camera on the new position.
  try { g.step(1); } catch {}
  g.centerOn(tx + 0.5, ty + 0.5);
  return g.posTiles(0);
}, [x, y]);

const zoomIn = async (wheelY = -700) => {
  await page.mouse.move(640, 360);
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, wheelY);
  await page.waitForTimeout(250);
};
const zoomOut = async (wheelY = 700) => {
  await page.mouse.move(640, 360);
  for (let i = 0; i < 4; i++) await page.mouse.wheel(0, wheelY);
  await page.waitForTimeout(250);
};

// ---------------- Scene 1: town NPCs (16-dir town + field NPCs, incl. variants) ----------------
try {
  await openMission('thornwick-market');
  await dismissDialogue();
  // Variant field NPCs: Corporal Vane (30,22) and Tinker Pip (46,26) -> stand at (37,24).
  await revealAt(37, 24);
  await page.waitForTimeout(300);
  await zoomIn(-700);
  await page.waitForTimeout(4800);
  await revealAt(37, 24);
  await page.evaluate(() => window.__game.step(3));
  await page.waitForTimeout(500);
  await shot('phase3a-town-variants.png');
  report.scenes.town = await page.evaluate(() => ({
    town: window.__game.sim.towns?.[0]?.def?.name,
    loaded: window.__game.paket12Loaded(),
    zoom: window.__game.zoom(),
    npcIds: (window.__game.sim.towns?.[0]?.def?.npcs ?? []).map((n) => n.id).filter((id) => /^(npc-|field-)/.test(id)),
  }));
  await zoomOut(700);
  // Market square: Hobb (31,15), Marta (24,15), Garrick (15,13).
  await revealAt(27, 16);
  await page.waitForTimeout(2600);
  await page.evaluate(() => window.__game.step(3));
  await zoomIn(-700);
  await revealAt(27, 16);
  await page.waitForTimeout(400);
  await shot('phase3a-town-oakhaven-npcs.png');
  await zoomOut(700);
} catch (e) {
  report.scenes.townError = String(e);
}

// ---------------- Scene 2: tavern mercenary names ----------------
try {
  await openMission('thornwick-market');
  await dismissDialogue();
  const entered = await page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    const town = sim.towns?.[0];
    if (!town) return { ok: false, why: 'no town' };
    const c = town.centre?.[0];
    if (!c) return { ok: false, why: 'no centre' };
    sim.place(0, Math.floor(c[0]), Math.floor(c[1]));
    try { sim.explored?.fill(1); sim.visible?.fill(1); } catch {}
    g.centerOn(c[0], c[1]);
    return { ok: true, centre: c, centreAll: town.centre };
  });
  report.scenes.tavernEnter = entered;
  // Try the real interaction path: place hero on the tavern centre and queue a town enter command.
  await page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    const c = sim.towns?.[0]?.centre?.[0];
    if (c) { sim.place(0, Math.floor(c[0]) - 1, Math.floor(c[1]) - 1); g.queue({ type: 'town', op: 'enter', town: 0, v: 0 }); }
  });
  await page.waitForTimeout(500);
  try { await page.evaluate(() => window.__game.step(2)); } catch {}
  await page.waitForTimeout(1200);
  await dismissDialogue();
  await page.waitForTimeout(400);
  report.scenes.tavern = await page.evaluate(() => {
    const txt = document.body.innerText;
    const panel = document.querySelector('.merc-panel');
    return {
      inside: window.__game.sim.town?.inside,
      panelText: panel ? panel.innerText.replace(/\s+/g, ' ').slice(0, 500) : null,
      buttons: [...document.querySelectorAll('.merc-panel .items button')].map((b) => b.textContent?.trim()),
      heading: document.querySelector('.merc-panel h3')?.textContent ?? null,
      draftedHit: ['Bram Tolliver', 'Sella Marrow', 'Odo Fenwick', 'Marta Quill', 'Henric Voss', 'Pella Rusk'].filter((n) => txt.includes(n)),
    };
  });
  await shot('phase3a-tavern-mercs.png');
} catch (e) {
  report.scenes.tavernError = String(e);
}

// ---------------- Scene 3: Ashkarath boss (special/attack/death) ----------------
try {
  await openMission('cinder-throne');
  await dismissDialogue();
  const boss = await page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    let id = -1;
    for (let i = 0; i < sim.count; i++) if (sim.cb.family[i] === 'ashkarath') { id = i; break; }
    return { id, count: sim.count };
  });
  report.scenes.boss = boss;
  if (boss.id >= 0) {
    const spot = await page.evaluate((bossId) => {
      const g = window.__game;
      const sim = g.sim;
      const [bx, by] = g.posTiles(bossId);
      const map = sim.map;
      const bad = (tx, ty) => tx < 1 || ty < 1 || tx >= map.w - 1 || ty >= map.h - 1 || [1, 2, 7, 8].includes(map.terrain[ty * map.w + tx]) || (map.blocked && map.blocked[ty * map.w + tx]);
      let spot = null;
      for (const r of [3, 4, 2, 5]) {
        for (const [dx, dy] of [[-r, 0], [r, 0], [0, r], [0, -r], [-r, -1], [r, 1]]) {
          const tx = Math.round(bx) + dx, ty = Math.round(by) + dy;
          if (!bad(tx, ty)) { spot = [tx, ty]; break; }
        }
        if (spot) break;
      }
      spot = spot ?? [Math.round(bx) - 3, Math.round(by)];
      try { sim.explored?.fill(1); sim.visible?.fill(1); } catch {}
      sim.place(0, spot[0], spot[1]);
      sim.cb.hpMax[0] = Math.max(sim.cb.hpMax[0], 9000);
      sim.cb.hp[0] = sim.cb.hpMax[0];
      sim.cb.hpMax[bossId] = Math.max(sim.cb.hpMax[bossId], 12000);
      sim.cb.hp[bossId] = sim.cb.hpMax[bossId];
      g.centerOn(spot[0] + 1.5, spot[1] + 0.5);
      return { spot, bossTile: [bx, by] };
    }, boss.id);
    report.scenes.boss.spot = spot;
    let art = null;
    for (let i = 0; i < 40; i++) {
      await page.waitForTimeout(350);
      try { await page.evaluate(() => window.__game.step(2)); } catch {}
      art = await page.evaluate((id) => window.__game.unitArt(id), boss.id);
      if (art?.kind === 'paket12-actor') break;
    }
    report.scenes.boss.art = art;
    report.scenes.boss.loaded = await page.evaluate(() => window.__game.paket12Loaded());
    await zoomIn(-500);
    // Resume real-time briefly so the boss closes in and acts; sample clips each 150ms.
    const clips = new Set();
    await page.keyboard.press('Pause'); // resume
    let shotSpecial = false;
    let shotAttack = false;
    for (let i = 0; i < 36; i++) {
      await page.waitForTimeout(160);
      const a = await page.evaluate((id) => window.__game.unitArt(id), boss.id);
      if (a?.resolvedClip) clips.add(a.resolvedClip);
      if (!shotSpecial && a?.resolvedClip === 'special') {
        shotSpecial = true;
        await page.keyboard.press('Pause');
        await page.waitForTimeout(120);
        await page.evaluate(() => window.__game.centerOn(window.__game.posTiles(0)[0] + 2, window.__game.posTiles(0)[1]));
        report.scenes.boss.artSpecial = await page.evaluate((id) => window.__game.unitArt(id), boss.id);
        await shot('phase3a-boss-ashkarath-special.png');
        await page.keyboard.press('Pause');
      } else if (!shotAttack && a?.resolvedClip === 'attack') {
        shotAttack = true;
        await page.keyboard.press('Pause');
        await page.waitForTimeout(120);
        report.scenes.boss.artAttack = await page.evaluate((id) => window.__game.unitArt(id), boss.id);
        await shot('phase3a-boss-ashkarath-attack.png');
        await page.keyboard.press('Pause');
      }
      if (shotSpecial && shotAttack) break;
    }
    if (!(await page.evaluate(() => window.__game.paused?.()))) await page.keyboard.press('Pause');
    await page.waitForTimeout(200);
    report.scenes.boss.clips = [...clips];
    if (!shotSpecial && !shotAttack) await shot('phase3a-boss-ashkarath-live.png');
    // Death pose: drop the boss and step a few ticks.
    await page.evaluate((id) => { const sim = window.__game.sim; sim.cb.hp[id] = 0; }, boss.id);
    await page.evaluate(() => window.__game.step(4));
    await page.waitForTimeout(250);
    report.scenes.boss.deathArt = await page.evaluate((id) => window.__game.unitArt(id), boss.id);
    await shot('phase3a-boss-ashkarath-death.png');
    await zoomOut(500);
  }
} catch (e) {
  report.scenes.bossError = String(e);
}

// ---------------- Scene 4: bog-leech / cultist-warden pack in Act 1 world ----------------
try {
  await openMission('act1-world');
  await dismissDialogue();
  const pack = await page.evaluate(() => {
    const g = window.__game;
    const sim = g.sim;
    const hits = [];
    for (let i = 0; i < sim.count; i++) {
      const fam = sim.cb.family[i];
      if (fam === 'bog-leech' || fam === 'cultist-warden') {
        const [x, y] = g.posTiles(i);
        hits.push({ id: i, fam, x, y });
      }
    }
    if (!hits.length) return { hits: 0 };
    let best = null;
    for (const s of hits) {
      const near = hits.filter((h) => Math.hypot(h.x - s.x, h.y - s.y) <= 4.5);
      if (!best || near.length > best.near.length) best = { s, near };
    }
    const cx = Math.round(best.s.x), cy = Math.round(best.s.y);
    const map = sim.map;
    const bad = (tx, ty) => tx < 1 || ty < 1 || tx >= map.w - 1 || ty >= map.h - 1 || [1, 2, 7, 8].includes(map.terrain[ty * map.w + tx]) || (map.blocked && map.blocked[ty * map.w + tx]);
    let spot = [cx, cy];
    outer: for (const r of [3, 4, 2, 5]) {
      for (const [dx, dy] of [[-r, 0], [r, 0], [0, r], [0, -r], [-r, -1], [r, 1]]) {
        if (!bad(cx + dx, cy + dy)) { spot = [cx + dx, cy + dy]; break outer; }
      }
    }
    sim.place(0, spot[0], spot[1]);
    sim.cb.hpMax[0] = Math.max(sim.cb.hpMax[0], 9000);
    sim.cb.hp[0] = sim.cb.hpMax[0];
    g.centerOn(spot[0] + 0.5, spot[1] + 0.5);
    return { hits: hits.length, families: [...new Set(hits.map((h) => h.fam))], near: best.near.length, spot, ids: best.near.slice(0, 6).map((h) => h.id) };
  });
  report.scenes.enemies = pack;
  if (pack.hits) {
    let arts = [];
    for (let i = 0; i < 40; i++) {
      await page.waitForTimeout(350);
      try { await page.evaluate(() => window.__game.step(1)); } catch {}
      arts = await page.evaluate((ids) => ids.map((id) => ({ id, art: window.__game.unitArt(id) })), pack.ids ?? []);
      if (arts.length && arts.every((a) => a.art?.kind === 'paket12-actor')) break;
    }
    report.scenes.enemies.arts = arts;
    // Reveal the local area so the screenshot is readable (fog of war stays dark otherwise).
    await page.evaluate(() => {
      const g = window.__game;
      const sim = g.sim;
      try { sim.explored?.fill(1); sim.visible?.fill(1); } catch {}
      g.centerOn(g.posTiles(0)[0] + 0.5, g.posTiles(0)[1] + 0.5);
    });
    await zoomIn(-500);
    await page.waitForTimeout(500);
    await shot('phase3a-enemies-bog-leech-cultist.png');
    await zoomOut(500);
  }
} catch (e) {
  report.scenes.enemiesError = String(e);
}

await browser.close();
report.endedAt = new Date().toISOString();
mkdirSync('.planning', { recursive: true });
writeFileSync(reportFile, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ shots: report.shots, errors: report.errors, scenes: report.scenes }, null, 2));
