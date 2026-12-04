#!/usr/bin/env node
/**
 * Scripted Act I playtest player.
 *
 *   node tools/playtest-drive.mjs --url http://localhost:5173 --minutes 40
 *   node tools/playtest-drive.mjs --url http://localhost:4173 --minutes 40 --out .planning/playtest
 *
 * Opens the game with `?playtest=1` in Chromium, reads `window.__playtest.snapshot()`
 * ~10 times a second, decides with `tools/playtest-brain.mjs` and writes the same
 * control bits the keyboard would (`window.__playtest.act`). Potions are drunk by
 * pressing the real `1` key, shopping is done by clicking the real shop buttons.
 * Nothing is teleported, spawned or skipped: if the bot cannot make progress it
 * records `stuck`, takes a screenshot and moves on.
 *
 * Screenshots land in `<out>/shoots/NN-reason.png`, the raw telemetry export in
 * `<out>/events.json`. The process never fails the run on a game error.
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { decide } from "./playtest-brain.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, "..");

function parseArgs(argv) {
  const out = {
    url: "http://localhost:5173",
    minutes: 15,
    out: join(ROOT, ".planning", "playtest"),
    headful: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => argv[++i];
    if (arg === "--url") out.url = String(next());
    else if (arg === "--minutes") out.minutes = Math.max(0.2, Number(next()) || 15);
    else if (arg === "--out") out.out = resolve(String(next()));
    else if (arg === "--headful") out.headful = true;
    else if (arg === "--debug") out.debug = true;
    else if (arg === "--help" || arg === "-h") out.help = true;
  }
  return out;
}

/** Zone graph from the shipped map: `zones[].doors[]` is all a walker needs. */
function loadWorldMap() {
  const file = join(ROOT, "src", "worlds", "act1-world.map.json");
  try {
    const doc = JSON.parse(readFileSync(file, "utf8"));
    const zones = new Map();
    for (const zone of doc.zones ?? []) {
      zones.set(zone.id, {
        id: zone.id,
        name: zone.name,
        x: zone.x,
        y: zone.y,
        w: zone.w,
        h: zone.h,
        units: zone.units ?? 0,
        town: zone.id === "town",
        doors: zone.doors ?? [],
      });
    }
    return { zones };
  } catch (err) {
    console.warn(`Could not read the world map (${err.message}); using snapshots only.`);
    return { zones: new Map() };
  }
}

function zoneRoute(world, fromId, toId) {
  if (!world.zones.size || !fromId || !toId) return null;
  if (fromId === toId) return [toId];
  const prev = new Map([[fromId, null]]);
  const queue = [fromId];
  while (queue.length) {
    const id = queue.shift();
    const zone = world.zones.get(id);
    if (!zone) continue;
    for (const door of zone.doors) {
      if (prev.has(door.to) || !world.zones.has(door.to)) continue;
      prev.set(door.to, id);
      if (door.to === toId) {
        const path = [toId];
        let step = id;
        while (step !== null) {
          path.unshift(step);
          step = prev.get(step);
        }
        return path;
      }
      queue.push(door.to);
    }
  }
  return null;
}

/** Waypoints (tile coordinates) from the current zone along a route. */
function waypointsFor(world, route, hero) {
  if (!route || route.length === 0) return [];
  const points = [];
  for (let i = 0; i < route.length - 1; i++) {
    const zone = world.zones.get(route[i]);
    const door = zone?.doors.find((d) => d.to === route[i + 1]);
    if (!zone || !door) return points;
    points.push({ x: door.x + 0.5, y: door.y + 0.5, label: `door:${route[i]}→${route[i + 1]}` });
  }
  const last = world.zones.get(route[route.length - 1]);
  if (last) points.push({ x: last.x + last.w / 2, y: last.y + last.h / 2, label: `centre:${last.id}` });
  if (hero) {
    while (points.length > 1 && Math.hypot(points[0].x - hero.x, points[0].y - hero.y) < 1.2) points.shift();
  }
  return points;
}

function zoneAtPoint(world, point) {
  if (!point) return null;
  for (const zone of world.zones.values()) {
    if (point.x >= zone.x && point.x < zone.x + zone.w && point.y >= zone.y && point.y < zone.y + zone.h) {
      return zone;
    }
  }
  return null;
}

function closestZone(world, point) {
  let best = null;
  let bestD = Number.POSITIVE_INFINITY;
  for (const zone of world.zones.values()) {
    const dx = Math.max(zone.x - point.x, 0, point.x - (zone.x + zone.w));
    const dy = Math.max(zone.y - point.y, 0, point.y - (zone.y + zone.h));
    const d = Math.hypot(dx, dy);
    if (d < bestD) {
      bestD = d;
      best = zone;
    }
  }
  return best;
}

function pickTargetZone(world, snapshot, cleared, visited, wantsRestock) {
  const hero = snapshot.hero;
  const current =
    snapshot.zone?.id ?? (hero ? zoneAtPoint(world, hero)?.id ?? closestZone(world, hero)?.id : null);
  const scored = [];
  for (const zone of world.zones.values()) {
    const route = zoneRoute(world, current, zone.id);
    if (!route) continue;
    const cost = route.length - 1;
    if (zone.town) {
      if (!wantsRestock) continue;
      scored.push({ zone, cost: cost - 2 });
      continue;
    }
    if ((zone.units ?? 0) <= 0 || cleared.has(zone.id)) continue;
    scored.push({ zone, cost: cost + (visited.has(zone.id) ? 0.5 : 0) });
  }
  scored.sort((a, b) => a.cost - b.cost || (b.zone.units ?? 0) - (a.zone.units ?? 0));
  return scored[0]?.zone ?? null;
}

/** Buy the cheap healer stock from the real shop UI; best effort, never fatal. */
async function restockInTown(page) {
  const click = async (name) => {
    try {
      const button = page.getByRole("button", { name }).first();
      if ((await button.count()) === 0) return false;
      await button.click({ timeout: 1500 });
      await page.waitForTimeout(250);
      return true;
    } catch {
      return false;
    }
  };
  if (!(await click(/^shop$/i))) return 0;
  let bought = 0;
  for (let i = 0; i < 4; i++) {
    try {
      const draught = page.getByRole("button", { name: /draught|potion|elm|salve|tonic/i }).first();
      if ((await draught.count()) === 0) break;
      await draught.click({ timeout: 1200 });
      bought++;
      await page.waitForTimeout(150);
    } catch {
      break;
    }
  }
  if (bought > 0) {
    await click(/^confirm deal$/i);
    console.log(`  🧪 restocked ${bought} item(s)`);
  }
  await click(/^exit$/i);
  return bought;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log("Usage: node tools/playtest-drive.mjs [--url URL] [--minutes N] [--out DIR] [--headful]");
    return;
  }
  const shoots = join(args.out, "shoots");
  mkdirSync(shoots, { recursive: true });

  const world = loadWorldMap();
  const cleared = new Set();
  const visited = new Set();
  const milestones = new Set();
  let shootIndex = 0;
  let restocks = 0;
  const stats = { zones: new Set(), kills: 0, quests: 0, deaths: 0, stuck: 0, errors: 0, restocks: 0 };

  const browser = await chromium.launch({ headless: !args.headful });
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const shoot = async (reason) => {
    shootIndex += 1;
    const name = `${String(shootIndex).padStart(2, "0")}-${reason.replace(/[^a-z0-9-]+/gi, "-")}.png`;
    try {
      await page.screenshot({ path: join(shoots, name) });
      console.log(`  📸 ${name}`);
    } catch (err) {
      console.warn(`  screenshot failed: ${err.message}`);
    }
  };

  const url = new URL(args.url);
  url.searchParams.set("playtest", "1");
  console.log(`Opening ${url.toString()} (${args.minutes} min budget)`);
  try {
    await page.goto(url.toString(), { waitUntil: "domcontentloaded", timeout: 60_000 });
    await page.waitForFunction(() => Boolean(window.__playtest?.snapshot), null, { timeout: 120_000 });
  } catch (err) {
    stats.errors += 1;
    console.error(`Game did not start: ${err.message}`);
    await shoot("start-failed");
    await browser.close();
    return;
  }

  // A fresh session begins the same way a player's does: a click and a key.
  // The intro can still be building the world, so keep nudging until a hero exists.
  let heroReady = false;
  for (let i = 0; i < 60 && !heroReady; i++) {
    const snap = await page
      .evaluate(() => {
        try {
          return window.__playtest.snapshot();
        } catch {
          return null;
        }
      })
      .catch(() => null);
    heroReady = Boolean(snap?.hero);
    if (heroReady) break;
    // The first screen is the "Create your hero" panel: default picks + Start,
    // exactly what a player does. Fall back to a click/Space for the intro.
    try {
      const startButton = page.getByRole("button", { name: /^start$/i }).first();
      if ((await startButton.count()) > 0 && (await startButton.isVisible())) {
        await startButton.click({ timeout: 2000 });
      } else {
        await page.mouse.click(640, 420);
        await page.keyboard.press("Space");
      }
    } catch {
      try {
        await page.mouse.click(640, 420);
        await page.keyboard.press("Space");
      } catch {}
    }
    await page.waitForTimeout(1200);
  }
  if (!heroReady) console.warn("No hero after 90 s of nudging; playing anyway.");
  await shoot("session-start");

  const endAt = Date.now() + args.minutes * 60_000;
  let target = null;
  let waypoints = [];
  let wpIndex = 0;
  let lastZone = null;
  let progressAt = Date.now();
  let lastPos = null;
  let lastKeys = "";
  let nudgeUntil = 0;
  let nudgeDir = null;
  let nextEventPoll = 0;
  let eventCursor = 0;
  let shopping = false;
  let debugAt = 0;
  const NUDGES = [
    { x: 0, y: 4 },
    { x: 0, y: -4 },
    { x: -4, y: 0 },
    { x: 4, y: 0 },
  ];
  let nudgeCount = 0;
  let moveKey = "";
  let moveAt = 0;
  let drinkAt = 0;

  const callAct = async (keys) => {
    const payload = keys ?? {};
    const sig = `${payload.up ? 1 : 0}${payload.down ? 1 : 0}${payload.left ? 1 : 0}${payload.right ? 1 : 0}${payload.attack ? 1 : 0}${payload.interact ? 1 : 0}`;
    if (sig === lastKeys) return;
    lastKeys = sig;
    try {
      await page.evaluate((k) => window.__playtest.act(k), payload);
    } catch {}
  };

  while (Date.now() < endAt) {
    const snapshot = await page
      .evaluate(() => {
        try {
          return window.__playtest.snapshot();
        } catch {
          return null;
        }
      })
      .catch(() => null);
    if (!snapshot || !snapshot.hero) {
      await page.waitForTimeout(500);
      continue;
    }
    stats.zones.add(snapshot.zone?.id ?? "unknown");
    const now = Date.now();

    // Milestones come from the game's own telemetry, polled twice a second.
    if (now >= nextEventPoll) {
      nextEventPoll = now + 500;
      const exported = await page
        .evaluate(() => {
          try {
            return window.__playtest.export();
          } catch {
            return "[]";
          }
        })
        .catch(() => "[]");
      let events = [];
      try {
        events = JSON.parse(exported);
      } catch {}
      for (const ev of events.slice(eventCursor)) {
        if (ev.kind === "kill") stats.kills += 1;
        else if (ev.kind === "hero_down") {
          stats.deaths += 1;
          await shoot("death");
        } else if (ev.kind === "quest_complete") {
          stats.quests += 1;
          if (!milestones.has("quest-complete")) {
            milestones.add("quest-complete");
            await shoot("first-quest-complete");
          }
        } else if (ev.kind === "quest_offer" && !milestones.has("quest-offer")) {
          milestones.add("quest-offer");
          await shoot("first-quest");
        } else if (ev.kind === "level_up" && !milestones.has(`level:${ev.value}`)) {
          milestones.add(`level:${ev.value}`);
          await shoot(`level-${ev.value}`);
        } else if (ev.kind === "boss_start" && !milestones.has("boss")) {
          milestones.add("boss");
          await shoot("first-boss");
        } else if (ev.kind === "act_transition" && !milestones.has("act1")) {
          milestones.add("act1");
          await shoot("act1-end");
        } else if (ev.kind === "town_enter" && !milestones.has("town1")) {
          milestones.add("town1");
          await shoot("first-town-return");
        } else if (ev.kind === "zone_clear" && ev.zone) cleared.add(ev.zone);
        else if (ev.kind === "shop_open" && !milestones.has("shop")) {
          milestones.add("shop");
          await shoot("shop-open");
        }
      }
      eventCursor = events.length;
    }

    const hero = snapshot.hero;
    const moved = lastPos ? Math.hypot(hero.x - lastPos.x, hero.y - lastPos.y) : 0;
    lastPos = { x: hero.x, y: hero.y };
    const zoneKey = snapshot.zone?.id ?? null;
    if (zoneKey !== lastZone || moved > 0.1) {
      lastZone = zoneKey;
      progressAt = now;
    }

    // --------------------------------------------------------------- shopping
    if (snapshot.scene === "town" && !shopping) {
      shopping = true;
      const bought = await restockInTown(page);
      restocks += bought;
      stats.restocks += bought;
      shopping = false;
      continue;
    }

    // ------------------------------------------------------------------- plan
    const potions = hero.potions ?? 0;
    const wantsRestock = potions === 0 && (hero.gold ?? 0) >= 40 && restocks === 0;
    if (target && (cleared.has(target.id) || (target.town && !wantsRestock))) target = null;
    if (!target && world.zones.size) {
      target = pickTargetZone(world, snapshot, cleared, visited, wantsRestock);
      waypoints = [];
      wpIndex = 0;
    }

    let objective = null;
    if (target) {
      const fromId =
        snapshot.zone?.id ??
        (zoneAtPoint(world, hero) ?? closestZone(world, hero))?.id ??
        null;
      if (!waypoints.length) {
        const route = zoneRoute(world, fromId, target.id);
        waypoints = route ? waypointsFor(world, route, hero) : [];
        wpIndex = 0;
        // No route (unknown zone or missing doors): walk straight at the centre.
        if (!waypoints.length && target) {
          waypoints = [
            { x: target.x + target.w / 2, y: target.y + target.h / 2, label: `straight:${target.id}` },
          ];
        }
      }
      while (wpIndex < waypoints.length) {
        const wp = waypoints[wpIndex];
        if (Math.hypot(wp.x - hero.x, wp.y - hero.y) < 1.8) wpIndex += 1;
        else break;
      }
      const wp = waypoints[wpIndex];
      if (wp) objective = { x: wp.x, y: wp.y, label: wp.label };
      else if (snapshot.zone?.id === target.id) {
        visited.add(target.id);
        objective = { x: target.x + target.w / 2, y: target.y + target.h / 2, label: "patrol" };
      }
    }

    if (now < nudgeUntil && nudgeDir) objective = { x: hero.x + nudgeDir.x, y: hero.y + nudgeDir.y };

    // ------------------------------------------------------------------ stuck
    const stalledMs = now - progressAt;
    if (stalledMs > 60_000) {
      stats.stuck += 1;
      progressAt = now;
      try {
        await page.evaluate(
          (detail) => window.__playtest.event("stuck", { detail, value: 60 }),
          `no progress in ${target?.id ?? snapshot.zone?.id ?? "world"}`,
        );
      } catch {}
      await shoot("stuck");
      waypoints = [];
      wpIndex = 0;
      if (target) {
        visited.add(target.id);
        target = null;
      }
      nudgeUntil = now + 1200;
      nudgeDir = Math.random() < 0.5 ? { x: -4, y: -2 } : { x: 0, y: -4 };
      continue;
    }
    if (stalledMs > 3000 && now >= nudgeUntil) {
      nudgeUntil = now + 700;
      // Rotate through the four directions so a wall on one side gets tried from all.
      nudgeDir = NUDGES[nudgeCount++ % NUDGES.length];
    }

    // ------------------------------------------------------------------- act
    const decision = decide({ ...snapshot, objective });
    const wantMove =
      decision.reason === "objective" &&
      objective &&
      Number.isFinite(objective.x) &&
      Number.isFinite(objective.y);
    if (decision.reason === "fight") {
      // Short-range fighting is done with the same bits a keyboard writes.
      await callAct(decision.keys);
      moveKey = "";
    } else if (wantMove) {
      // Travel uses the engine's own click-to-move pathing (a real move order).
      // Never mix that with movement keys: each key step would cancel the path.
      await callAct({});
      const targetKey = `${objective.x.toFixed(1)},${objective.y.toFixed(1)}`;
      if (targetKey !== moveKey || now - moveAt > 1500) {
        moveKey = targetKey;
        moveAt = now;
        try {
          await page.evaluate(
            ([x, y]) => window.__playtest.moveTo(x, y),
            [objective.x, objective.y],
          );
        } catch {}
      }
    } else {
      await callAct(decision.keys);
      if (moveKey) {
        moveKey = "";
        try {
          await page.evaluate(() => window.__playtest.act({}));
        } catch {}
      }
    }
    if (args.debug && now - debugAt > 2000) {
      debugAt = now;
      console.log(
        `  dbg t=${Math.round(now - endAt + args.minutes * 60000)}ms hero=${hero.x.toFixed(1)},${hero.y.toFixed(1)} hp=${hero.hp}/${hero.maxHp} zone=${snapshot.zone?.id ?? "null"} scene=${snapshot.scene} target=${target?.id ?? "-"} wp=${wpIndex}/${waypoints.length} stalled=${stalledMs} reason=${decision.reason} keys=${JSON.stringify(decision.keys)}`,
      );
    }
    if (decision.drink && now - drinkAt > 1500) {
      drinkAt = now;
      try {
        await page.keyboard.press("1");
      } catch {}
    }
    await page.waitForTimeout(90);
  }

  await callAct({});
  const exported = await page
    .evaluate(() => {
      try {
        return window.__playtest.export();
      } catch {
        return "[]";
      }
    })
    .catch(() => "[]");
  const eventsFile = join(args.out, "events.json");
  writeFileSync(eventsFile, exported, "utf8");
  await shoot("final");
  await browser.close();

  let playedMs = 0;
  try {
    const parsed = JSON.parse(exported);
    playedMs = parsed.length ? parsed[parsed.length - 1].t : 0;
  } catch {}
  console.log("");
  console.log(`Played ${(playedMs / 60_000).toFixed(1)} in-game minutes (${args.minutes} min wall clock).`);
  console.log(
    `Zones: ${stats.zones.size} | kills: ${stats.kills} | quests: ${stats.quests} | deaths: ${stats.deaths} | stuck: ${stats.stuck} | restocks: ${stats.restocks}`,
  );
  console.log(`Events written to ${eventsFile}`);
  console.log(`Screenshots: ${shootIndex} in ${shoots}`);
  console.log("Next: node tools/playtest-report.mjs .planning/playtest/events.json");
}

main().catch((err) => {
  console.error("playtest-drive stopped:", err?.message ?? err);
  process.exitCode = 0;
});
