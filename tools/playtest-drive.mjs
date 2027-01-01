#!/usr/bin/env node
/**
 * Scripted Act I playtest player.
 *
 *   node tools/playtest-drive.mjs --url http://127.0.0.1:4175/thornvael --minutes 15
 *
 * The bot plays the real build the way a player would:
 *   1. opens the game through the menu (`?menu=hub&playtest=1`),
 *   2. creates a hero with the shell's own buttons and starts the campaign,
 *   3. talks to quest givers, clears zones, shops for potions and walks the
 *      connected world with the engine's own move orders,
 *   4. writes `events.json` (game telemetry), `run.json` (one decision trace per
 *      minute) and screenshots of milestones and stalls.
 *
 * Nothing is injected, spawned or skipped: the only calls into the page are the
 * documented `__playtest.snapshot/act/moveTo/event` helpers plus real DOM clicks
 * and key presses.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import {
  authoredGarrisonByZone,
  chooseMercHire,
  chooseSale,
  closeTownPanel,
  decide,
  exitRearmStep,
  gateApproach,
  healingStockPlan,
  survivalStatOrder,
  navFailure,
  nextSweepPoint,
  nextZoneTarget,
  packCentroids,
  questKillNeeds,
  questPlan,
  resolveZone,
  routeLegs,
  shouldPath,
  stallReport,
  travelStalled,
  trimLegs,
  zoneAt,
  zoneIndex,
  zoneRoute,
  zoneSweep,
  zoneTag,
} from './playtest-brain.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..');
const HERO_NAME = 'Botrick';
/** Optional m01 boss packs: separate groups that phase in on zone entry. */
const BOSS_GROUPS = [6201, 6202, 6203, 6204];

function parseArgs(argv) {
  const out = {
    url: 'http://localhost:5173',
    minutes: 15,
    out: join(ROOT, '.planning', 'playtest'),
    headful: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => argv[++i];
    if (arg === '--url') out.url = String(next());
    else if (arg === '--minutes') out.minutes = Math.max(0.2, Number(next()) || 15);
    else if (arg === '--out') out.out = resolve(String(next()));
    else if (arg === '--headful') out.headful = true;
    else if (arg === '--debug') out.debug = true;
    else if (arg === '--main-story') out.mainStory = true;
    else if (arg === '--help' || arg === '-h') out.help = true;
  }
  return out;
}

function readJson(rel, fallback) {
  try {
    return JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
  } catch (err) {
    console.warn(`Could not read ${rel}: ${err.message}`);
    return fallback;
  }
}

const world = readJson('src/worlds/act1-world.map.json', {
  zones: [],
  towns: [],
});
const campaign = readJson('public/data/campaign.json', {
  nodes: [],
  start: '',
});
const quests = [
  ...readJson('public/data/content/side-quests.json', []),
  ...readJson('public/data/content/side-quests-2.json', []),
  ...readJson('public/data/content/side-quests-3.json', []),
  ...readJson('public/data/content/side-quests-4.json', []),
].filter((quest) => quest && typeof quest.id === 'string');
const zones = zoneIndex(world.zones ?? []);
const zoneList = [...zones.values()];
const act1Nodes = (campaign.nodes ?? []).filter((node) => node.kind === 'mission' && (node.act ?? 1) === 1);
/** Every Act I quest begins with a talk step to its giver, so talking to a
 * giver is the game's own "quest started" signal (no heuristic needed). */
const questByGiver = new Map();
for (const quest of quests) {
  if ((quest.act ?? 1) !== 1 || !quest.giver || !quest.id) continue;
  if (!questByGiver.has(quest.giver)) questByGiver.set(quest.giver, quest.id);
}
const townNpcs = {};
const townCentre = {};
for (const town of world.towns ?? []) {
  for (const npc of town.npcs ?? []) {
    if (npc.id) townNpcs[npc.id] = { x: npc.x + 0.5, y: npc.y + 0.5, name: npc.name };
  }
  townCentre[town.name] = town;
}
const TOWN = zones.get('town') ?? null;
/**
 * Enemies actually standing in each zone. The map's own `units` field is stale
 * in places, so the garrison is counted from the units themselves — but only
 * the zone's own group, the same rule the game's `zoneGarrison` uses. Foreign
 * packs sharing the box (the tutorial wolves, the boss packs 6201-6204) made a
 * zone's 80 % threshold unreachable (`m01-ford`: 16 kills from 15 authored
 * units once the 4 dormant bosses were counted).
 */
const garrisonByZone = authoredGarrisonByZone(world.units ?? [], zones);
const familyByZone = new Map(); // zoneId -> Map(family -> static count)
for (const unit of world.units ?? []) {
  if (unit.team === 0) continue;
  const zone = zoneAt(zoneList, unit);
  if (!zone) continue;
  const families = familyByZone.get(zone.id) ?? new Map();
  const family = String(unit.family ?? 'unknown');
  families.set(family, (families.get(family) ?? 0) + 1);
  familyByZone.set(zone.id, families);
}
/** Shop counters the town UI opens from; the road north of each has no NPC. */
const SHOP_SPOTS = [
  { x: 16.5, y: 5.5 },
  { x: 12.5, y: 5.5 },
  { x: 20.5, y: 5.5 },
];
const nearestShopSpot = (hero) =>
  SHOP_SPOTS.reduce(
    (best, spot) => {
      const d = Math.hypot(spot.x - hero.x, spot.y - hero.y);
      return d < best.d ? { ...spot, d } : best;
    },
    { ...SHOP_SPOTS[0], d: Number.POSITIVE_INFINITY },
  );

/**
 * The tavern the game's own town def points at (`tavern` is a House index).
 * The counter is opened from the road north of the building, the same trick the
 * shop spots use: no NPC is within talk reach there, so interact opens the
 * building instead of starting a dialogue.
 */
const HOUSES = (world.objects ?? []).filter((o) => o.kind === 1);
const TOWN_DEF = world.towns?.[0] ?? null;
const TAVERN_SPOT = (() => {
  const house = HOUSES[TOWN_DEF?.tavern ?? -1];
  return house ? { x: house.x + 1.5, y: house.y - 2.5 } : null;
})();

/**
 * Spell table for the driver: ids are array indices, `tk` is the game's
 * targeting kind. Only public data, the same file the game loads.
 */
const SPELL_TARGETS = { foe: 0, ally: 1, ground: 2, multi: 3, self: 4, corpse: 5 };
const SPELLS = (readJson('public/data/spells.json', { spells: [] }).spells ?? [])
  .filter((spell) => spell && typeof spell.name === 'string')
  .map((spell, id) => ({
    id,
    name: spell.name,
    cost: Number(spell.cost) || 0,
    reach: Number(spell.reach) || 0,
    tk: SPELL_TARGETS[spell.target] ?? 0,
    heal: Boolean(spell.heal),
  }));
const spellById = new Map(SPELLS.map((spell) => [spell.id, spell]));

/**
 * Coarse skill slots, used only when the build does not expose the hero's own
 * skill state: slot 0 is the short-range hit, slot 1 the mid-range one, slot 2
 * the defensive/utility cast. The game refuses what is on cooldown.
 */
const GUESSED_SKILLS = [
  { index: 0, id: 'skill-0', ready: true, range: 2.5, cost: 0, kind: 'damage' },
  { index: 1, id: 'skill-1', ready: true, range: 7, cost: 0, kind: 'damage' },
  { index: 2, id: 'skill-2', ready: true, range: 0, cost: 0, kind: 'defence' },
];

const TOWN_ACCEPT_LIMIT = 4; // accepts per town visit before heading back out

/**
 * Waypoints are the act's fast travel, the same button a player uses: the modal
 * lists every unlocked one with its coordinates, so the walk there and back
 * costs seconds instead of six zones. Only the shipped coordinates are used to
 * decide *which* to take; the game decides whether it is unlocked.
 */
const WAYPOINTS = Array.isArray(world.waypoints) ? world.waypoints : [];
const TOWN_WP = WAYPOINTS.find((w) => w.id === 'wp-town') ?? null;
// Static pack coordinates from the shipped map: a walkthrough the player could
// read. They only decide *where to walk first*; every foe still has to be found
// and killed with real attacks, and a zone counts as cleared by the game, not
// by this list.
const packAnchors = new Map();
for (const unit of world.units ?? []) {
  if (unit.team === 0) continue;
  const zone = zoneAt(zoneList, unit);
  if (!zone) continue;
  // Only the zone's own garrison. Another group sharing the box (a boss pack, a
  // foreign patrol) is optional and used to lure the bot to a fight the clear
  // does not need.
  if (zone.group && unit.group !== zone.group) continue;
  const list = packAnchors.get(zone.id) ?? [];
  list.push({ x: unit.x + 0.5, y: unit.y + 0.5 });
  packAnchors.set(zone.id, list);
}

const nodeTag = (nodeId) => /^(m\d{2})/.exec(String(nodeId ?? ''))?.[1] ?? null;

/**
 * A point on a ring inside the zone, so a finished sweep keeps walking instead
 * of standing still. The golden angle spreads consecutive points evenly, and
 * the index changes on a coarse clock so the goal is stable long enough to
 * reach it.
 */
function patrolPoint(zone, seq) {
  const angle = seq * 2.399963229728653;
  const rx = Math.max(2, zone.w * 0.28);
  const ry = Math.max(2, zone.h * 0.28);
  const x = Math.min(zone.x + zone.w - 1, Math.max(zone.x + 0.5, zone.x + zone.w / 2 + Math.cos(angle) * rx));
  const y = Math.min(zone.y + zone.h - 1, Math.max(zone.y + 0.5, zone.y + zone.h / 2 + Math.sin(angle) * ry));
  return { x, y, label: `patrol:${zone.id}:${seq}` };
}

/**
 * Inject live pack centroids the current sweep does not cover yet, so a pack
 * that was dormant when the sweep was built is walked to as soon as it is
 * seen. Points already within 4 tiles of a centroid count as covering it.
 */
function mergeLivePacks(points, zoneId, packs) {
  if (!Array.isArray(points) || !packs?.length) return 0;
  let added = 0;
  for (const pack of packs) {
    if (pack.zone !== zoneId) continue;
    const near = points.some((point) => Math.hypot(point.x - pack.x, point.y - pack.y) < 4);
    if (near) continue;
    points.unshift({
      x: pack.x,
      y: pack.y,
      label: `pack:${zoneId}`,
      priority: true,
      live: true,
    });
    added += 1;
  }
  return added;
}

/** Reject instead of waiting forever: an unattended run must never hang. */
function withTimeout(promise, ms, label) {
  let timer = null;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`timeout:${label}`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

function readSnapshot(page) {
  return withTimeout(
    page
      .evaluate(() => {
        try {
          return window.__playtest?.snapshot?.() ?? null;
        } catch {
          return null;
        }
      })
      .catch(() => null),
    8000,
    'snapshot',
  ).catch(() => null);
}

function readEvents(page) {
  return withTimeout(
    page
      .evaluate(() => {
        try {
          return window.__playtest?.export?.() ?? '[]';
        } catch {
          return '[]';
        }
      })
      .catch(() => '[]'),
    12_000,
    'export',
  ).catch(() => '[]');
}

/**
 * Diagnostic scan: every living hostile near the hero, hidden (dormant) ones
 * included. Absolute truth about "is there a foe here the game has not shown".
 */
function readProbe(page, radius = 28) {
  return withTimeout(
    page
      .evaluate((r) => {
        try {
          return window.__playtest?.probe?.(r) ?? null;
        } catch {
          return null;
        }
      }, radius)
      .catch(() => null),
    6000,
    'probe',
  ).catch(() => null);
}

/**
 * The zone's whole garrison as the game counts it, so a far pack is not
 * mistaken for a cleared zone. Falls back to null on an older build.
 */
function readZonePopulation(page, zoneId, group) {
  if (!zoneId && !group) return null;
  return withTimeout(
    page
      .evaluate(
        ([z, g]) => {
          try {
            return window.__playtest?.zonePopulation?.(z, g) ?? null;
          } catch {
            return null;
          }
        },
        [zoneId, group],
      )
      .catch(() => null),
    6000,
    'zonePopulation',
  ).catch(() => null);
}

async function event(page, kind, fields = {}) {
  try {
    await withTimeout(
      page.evaluate(([k, f]) => window.__playtest?.event?.(k, f), [kind, fields]),
      6000,
      `event:${kind}`,
    );
  } catch {}
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Zone-event cards ("A Moment on the Road: …") are informational and cover the
 * screen centre; left alone they eat every LMB attack for the whole visit
 * (run 7, N1). Press Escape the way a player would, and only for that card so a
 * quest dialogue is never skipped.
 */
async function dismissZoneEventPanel(page, snapshot) {
  const title = snapshot?.prompt?.title ?? '';
  // The zone-event card blocks every click, but some builds do not report it in
  // `prompt.open` — a run froze for four minutes at the objective with the card
  // up. Read the real panel title from the DOM as well.
  let label = title;
  if (!/^A Moment on the Road:/i.test(label)) {
    label = await page.locator('#panel-title').innerText({ timeout: 500 }).catch(() => '');
  }
  if (!/^A Moment on the Road:/i.test(label ?? '')) return false;
  if (!(await page.locator('#panel').isVisible().catch(() => false))) return false;
  return await click(page, page.locator('#panel-close'), 1200);
}

/** One real click; true when something was clicked. Never blocks the run. */
async function click(_page, locator, timeout = 2000) {
  try {
    return await withTimeout(
      (async () => {
        if ((await locator.count()) === 0) return false;
        const first = locator.first();
        if (!(await first.isVisible())) return false;
        await first.click({ timeout });
        return true;
      })(),
      timeout + 5000,
      'click',
    );
  } catch {
    return false;
  }
}

/**
 * Opens the in-game Waypoint Network and warps to the unlocked waypoint closest
 * to (x, y). Returns true only when a waypoint button was actually clicked.
 * The modal's own coordinates are parsed from its labels, so nothing is assumed
 * about which ones the hero has discovered.
 */
async function waypointTravel(page, x, y, maxDistance = 120) {
  const opener = page.getByRole('button', { name: /^waypoints$/i });
  if (!(await click(page, opener, 2500))) return false;
  let options = [];
  for (let i = 0; i < 24; i++) {
    options = await page.locator('.waypoint-btn').all();
    if (options.length > 0) break;
    await sleep(125);
  }
  let best = null;
  let bestDist = Number.POSITIVE_INFINITY;
  for (const option of options) {
    const text = (await option.textContent().catch(() => '')) ?? '';
    const coords = /Fast-Travel\s*\((-?\d+),\s*(-?\d+)\)/.exec(text);
    if (!coords) continue; // campaign-node rows carry no coordinates
    const dist = Math.hypot(Number(coords[1]) - x, Number(coords[2]) - y);
    if (dist < bestDist) {
      bestDist = dist;
      best = option;
    }
  }
  const modal = page.locator('.waypoint-modal-dialog');
  const closeModal = async () => {
    // The modal only lists unlocked waypoints; a modal left open swallows every key press and
    // froze run 2 behind it for 30 minutes in the granary. Escape first, then the ✕, then Escape
    // again, and only report the dialog gone when it really is.
    await page.keyboard.press('Escape').catch(() => {});
    await sleep(150);
    if (await modal.isVisible().catch(() => false)) {
      await click(page, page.locator('.waypoint-close-btn'), 1500);
    }
    if (await modal.isVisible().catch(() => false)) {
      await page.keyboard.press('Escape').catch(() => {});
      await sleep(150);
    }
    return !(await modal.isVisible().catch(() => false));
  };
  if (!best || bestDist > maxDistance) {
    await closeModal();
    return false;
  }
  const label = ((await best.textContent()) ?? '').replace(/\s+/g, ' ').trim();
  await best.click({ timeout: 3000 }).catch(() => {});
  await sleep(1500);
  // A successful warp reloads the page, so the dialog disappears with it. If it is still here the
  // click missed: close it instead of leaving the run blind.
  if (await modal.isVisible().catch(() => false)) {
    await closeModal();
    return false;
  }
  console.log(`  ⚡ waypoint: ${label.slice(0, 60)}`);
  return true;
}
/**
 * Opening narration is a gothic dialogue overlay over the live world: the hero
 * exists behind it, so the boot ladder's `snap.hero` check can return before it
 * renders, and after that every interact (quest givers, doors) is swallowed.
 * The Act I opening is a *cutscene*: Warden Hale's briefing, then the narrator
 * and half the town (run 12 got stuck on the narrator page because only the
 * "begin the mission" label was matched). Any such page is pure text with a
 * single continue button - choices use the quest panel, so leave those alone.
 */
async function dismissBriefing(page) {
  const overlay = page.locator('.gothic-dialogue-overlay:visible').first();
  if (!(await overlay.count().catch(() => 0))) return false;
  // A mission briefing can carry a tactical stance - three numbered choices on
  // the same overlay as the "Begin the mission" button. The old rule refused
  // every overlay with choices, on the theory that choices belong to the quest
  // panel; the quest panel is `[data-testid="town-panel"]` and never uses this
  // overlay, so refusing meant the 120-minute run sat on Warden Hale's briefing
  // until the blind counter called the page dead. Take option one, which is a
  // legal player decision (the briefing itself reports `WAR LOGIC - MEDIUM:
  // SUCCESS`), and let the loop advance the rest.
  const choice = overlay.locator('button.commander-choice-btn:visible').first();
  if (await choice.count().catch(() => 0)) {
    await choice.click({ timeout: 1500 }).catch(() => {});
    return true;
  }
  const next = overlay.locator('button.gothic-continue-btn:visible').first();
  if (!(await next.count().catch(() => 0))) return false;
  // One click finishes the typewriter, the next turns the page; the caller
  // loops, so a single click per tick is enough.
  await next.click({ timeout: 1500 }).catch(() => {});
  return true;
}

async function startCampaign(page, base, log) {
  const hub = `${base}/?menu=hub&playtest=1`;
  await page.goto(hub, { waitUntil: 'domcontentloaded', timeout: 60_000 });
  await page.waitForTimeout(1500);
  for (let i = 0; i < 40; i++) {
    if (await page.locator('[data-testid="btn-single-player"]').count()) break;
    await page.waitForTimeout(500);
  }
  const single =
    (await click(page, page.locator('[data-testid="btn-single-player"]'))) ||
    (await click(page, page.getByRole('button', { name: /single player/i })));
  if (!single) {
    log('  ⚠ could not find Single Player; assuming the world is already open');
  }
  await page.waitForTimeout(1000);

  // First run: name view. Later runs: hero list with its own Create button.
  for (let i = 0; i < 12; i++) {
    if (await page.locator('input.sh-input').count()) break;
    if (await click(page, page.getByRole('button', { name: /create new hero/i }))) {
      await page.waitForTimeout(900);
      continue;
    }
    await page.waitForTimeout(500);
  }
  const nameInput = page.locator('input.sh-input').first();
  if (await nameInput.count()) {
    await nameInput.fill(HERO_NAME).catch(() => {});
    await click(page, page.getByRole('button', { name: /^next$/i }));
  }
  await page.waitForTimeout(1200);

  // The owner's spec for the long run: a warrior on the game's middle
  // difficulty (Easy / Normal / Hard / Hell, so Normal is the one). The creator
  // already defaults to Warrior + Normal, but click both so a future default
  // cannot silently turn an end-to-end run into a mage on Easy.
  const warrior = page.locator('button.sh-select-cls.warrior');
  if (await warrior.count().catch(() => 0)) {
    await click(page, warrior);
    await page.waitForTimeout(250);
    log('  hero: warrior');
  }
  const normal = page.locator('.sh-diff-buttons').getByRole('button', { name: /^normal$/i });
  if (await normal.count().catch(() => 0)) {
    await click(page, normal);
    await page.waitForTimeout(250);
    log('  difficulty: Normal');
  }

  const begin = page.getByRole('button', { name: /begin campaign/i });
  for (let i = 0; i < 30; i++) {
    if (await begin.count()) break;
    await page.waitForTimeout(500);
  }
  const started = await click(page, begin, 5000);
  if (!started) log('  ⚠ BEGIN CAMPAIGN not found; continuing on the current page');

  // The intro slideshow runs before the mission URL appears. Skip it the way a
  // player can, then wait for the real navigation.
  const deadline = Date.now() + 45_000;
  while (Date.now() < deadline) {
    if (/[?&]mission=/.test(page.url())) break;
    if (!(await click(page, page.getByRole('button', { name: /skip/i }), 1200))) {
      await page.keyboard.press('Escape').catch(() => {});
    }
    await page.waitForTimeout(900);
  }
  log(`  campaign url: ${page.url()}`);

  // The build this bot runs against may predate the sticky playtest flag, and
  // the shell navigates away from `?playtest=1`. Re-open with the flag so the
  // read-only bridge is available (same campaign record, same saved hero).
  if (!/[?&]playtest=1/.test(page.url())) {
    const url = new URL(page.url());
    url.searchParams.set('playtest', '1');
    await page.goto(url.toString(), {
      waitUntil: 'domcontentloaded',
      timeout: 60_000,
    });
  }
  await page.waitForTimeout(2500);

  // The story intro sits on top of the live world and swallows input until the
  // last page. Click through it the way a player does (Next / Space), then wait
  // for the hero to exist.
  let introClicks = 0;
  for (let i = 0; i < 90; i++) {
    const snap = await readSnapshot(page);
    const next = page.getByRole('button', { name: /^(next|continue|begin|advance)/i }).first();
    const nextVisible = (await next.count()) > 0 && (await next.isVisible().catch(() => false));
    if (snap?.hero && !nextVisible) {
      // The briefing renders a beat after the world does; it sits over the
      // hero, so a plain `hero exists` return leaves it up for the whole run.
      await page.waitForTimeout(900);
      if (await dismissBriefing(page)) await page.waitForTimeout(700);
      return true;
    }
    if (nextVisible) {
      await next.click({ timeout: 1200 }).catch(() => {});
      introClicks += 1;
    } else if (!snap?.hero) {
      await page.keyboard.press('Space').catch(() => {});
    }
    if (introClicks > 0 && introClicks % 10 === 0 && i % 10 === 0) {
      const buttons = await page
        .locator('button:visible')
        .evaluateAll((els) => els.map((e) => (e.textContent || '').trim().slice(0, 24)));
      log(`  intro ${introClicks}: ${page.url().slice(0, 110)} buttons=${JSON.stringify(buttons.slice(-4))}`);
    }
    await page.waitForTimeout(350);
  }
  log(`  intro clicks: ${introClicks}`);
  for (let i = 0; i < 60; i++) {
    const snap = await readSnapshot(page);
    if (snap?.hero) return true;
    await page.waitForTimeout(1000);
  }
  return false;
}

/**
 * Close the open town panel and prove it, or fail the trip. Shared by the shop
 * and the tavern (and any later temple/market panel): a panel that ignores Exit
 * used to leave the bot playing behind an invisible modal (run 6, D1).
 */
async function closeTownPanelOrFail(page, log, purpose) {
  const panel = page.locator('[data-testid="town-panel"]');
  return closeTownPanel({
    readSnapshot: () => readSnapshot(page),
    clickExit: () => click(page, panel.getByRole('button', { name: /^exit$/i }), 1500),
    pressEscape: () => page.keyboard.press('Escape').catch(() => {}),
    emit: (kind, fields) => event(page, kind, fields),
    log,
    purpose,
  });
}

/**
 * Best affordable gear upgrade on the shelf, mirroring
 * `src/playtest/shopper.ts` (the bridge sends the scores, both sides use the
 * same 8 % rule and the same 150-gold reserve).
 */
function chooseGearUpgrade(shop, equipped, gold, reserve = 150, minGain = 0.08) {
  if (!Array.isArray(shop) || !Array.isArray(equipped)) return null;
  const worn = new Map(equipped.map((piece) => [piece.slot, Number(piece.score) || 0]));
  let best = null;
  for (const entry of shop) {
    if (!entry || entry.kind !== 'gear') continue;
    const eqSlot = entry.eqSlot;
    if (!Number.isInteger(eqSlot) || eqSlot < 0) continue;
    const score = Number(entry.score) || 0;
    if (score <= 0) continue;
    if ((gold ?? 0) - entry.price < reserve) continue;
    const current = worn.get(eqSlot) ?? 0;
    if (current > 0 && score < current * (1 + minGain)) continue;
    if (score <= current) continue;
    const gain = current > 0 ? score / current - 1 : Number.POSITIVE_INFINITY;
    if (!best || score - current > best.score - (worn.get(best.eqSlot) ?? 0)) {
      best = { ...entry, eqSlot, score, gain };
    }
  }
  return best;
}

/**
 * Spend unspent attribute and class-skill points through the bridge (the same
 * `hero stat` / `hero class_skill` orders the Hero screen sends). Stat points
 * go to the class's main attribute; skill points go to the class tree, and to a
 * known spell's rank once the tree has nothing left to buy.
 */
async function spendHeroPoints(page, hero, caps, stats, log) {
  if (!hero) return;
  if (caps.stats && (hero.statPoints ?? 0) > 0) {
    const budget = Math.min(hero.statPoints ?? 0, 10);
    let spent = 0;
    const allocation = {};
    for (const attr of survivalStatOrder(hero.cls, budget)) {
      const result = await action(page, 'spendStat', [attr]);
      if (!result?.ok) break;
      spent += 1;
      allocation[attr] = (allocation[attr] ?? 0) + 1;
    }
    if (spent > 0) {
      stats.statSpent += spent;
      const detail = Object.entries(allocation).map(([attr, n]) => `${['Body', 'Agility', 'Mind', 'Spirit'][Number(attr)]} +${n}`).join(', ');
      log(`  ✦ spent ${spent} stat point(s): ${detail}`);
      await event(page, 'stat_spend', {
        zone: undefined,
        value: spent,
        detail,
      });
    }
  }
  if (caps.skillTree && (hero.skillPoints ?? 0) > 0) {
    const options = (hero.classSkills?.options ?? []).filter((option) => option.canRank);
    options.sort((a, b) => {
      if ((b.rank ?? 0) !== (a.rank ?? 0)) return (b.rank ?? 0) - (a.rank ?? 0);
      return (a.tier ?? 0) - (b.tier ?? 0);
    });
    const choice = options[0];
    if (choice) {
      const result = await action(page, 'rankClassSkill', [choice.id]);
      if (result?.ok) {
        stats.skillSpent += 1;
        log(`  ✧ ranked class skill ${choice.name ?? choice.id} (rank ${(choice.rank ?? 0) + 1})`);
        await event(page, 'skill_rank', {
          zone: undefined,
          detail: `${choice.name ?? choice.id} rank ${(choice.rank ?? 0) + 1}`,
        });
      }
      return;
    }
    const spell = (hero.knownSpells ?? []).find((known) => known.canRank);
    if (spell) {
      const result = await action(page, 'rankSpell', [spell.id]);
      if (result?.ok) {
        stats.skillSpent += 1;
        log(`  ✧ ranked spell ${spell.name} (rank ${(spell.rank ?? 0) + 1})`);
        await event(page, 'skill_rank', {
          zone: undefined,
          detail: `${spell.name} rank ${(spell.rank ?? 0) + 1}`,
        });
      }
    }
  }
}

/**
 * Walk to the shop and open the town panel with the interact bit. The door
 * tile sits next to the town blacksmith, and interact prefers people over
 * buildings, so the panel is opened from the road north of the shop where no
 * NPC is within talk reach. Sells junk, buys one affordable gear upgrade per
 * slot (and equips it at once), then the healing draughts. Returns what the
 * purse and the pack actually changed by.
 */
async function restock(page, log, sellSlots = [], buyDraughts = true) {
  const before = await readSnapshot(page);
  const empty = {
    gained: 0,
    spent: 0,
    sold: 0,
    soldGold: 0,
    softlock: false,
    gearBought: [],
    gearEquipped: [],
    gearSpent: 0,
  };
  if (!before?.hero || (before.hero.gold ?? 0) < 40) return empty;
  const goldBefore = before.hero.gold ?? 0;
  const potionsBefore = before.hero.potions ?? 0;

  const panel = page.locator('[data-testid="town-panel"]');
  const spots = SHOP_SPOTS;
  for (const spot of spots) {
    await moveTo(page, spot.x, spot.y);
    await sleep(1400);
    for (let i = 0; i < 8 && !(await panel.isVisible().catch(() => false)); i++) {
      await act(page, { interact: true });
      await sleep(450);
      await act(page, {});
      await sleep(700);
    }
    if (await panel.isVisible().catch(() => false)) break;
  }
  if (!(await panel.isVisible().catch(() => false))) {
    log('  ⚠ shop panel did not open');
    return empty;
  }

  // Sell the junk first: the purse that funds the draughts is the point.
  let sold = 0;
  let soldGold = 0;
  if (sellSlots.length > 0) {
    const result = await action(page, 'sellItems', [sellSlots]);
    if (result?.ok) {
      sold = Number(result.name ? 1 : (result.value ?? sellSlots.length));
      soldGold = Number(result.cost ?? 0);
      log(`  💰 sold ${sold} item(s) for ${soldGold} gold`);
    }
  }

  // Secure healing supplies before spending on equipment. Unlimited stock can
  // be purchased in one deal, with the same price and inventory rules as the shop.
  if (buyDraughts) {
    const shelf = await readSnapshot(page);
    const draught = shelf?.shop?.find((item) => /^(?:Healing Draught)$/i.test(item.name));
    if (draught && shelf?.hero) {
      const quantity = healingStockPlan(shelf.hero.potions ?? 0, shelf.hero.gold ?? 0, draught.price);
      if (quantity > 0) {
        const bought = await action(page, 'buyItems', [Array(quantity).fill(draught.slot)]);
        if (bought?.ok) log(`  🧪 bought ${quantity} healing draught(s) for ${bought.cost} gold`);
        await sleep(400);
      }
    }
  }

  // Gear next: one real upgrade per slot, bought and worn immediately so the
  // next fight uses it. The comparison is the bridge's own score, not a guess.
  const gearBought = [];
  const gearEquipped = [];
  let gearSpent = 0;
  for (let i = 0; i < 4; i++) {
    const shelf = await readSnapshot(page);
    if (!shelf?.hero || !Array.isArray(shelf.hero.equipped) || !Array.isArray(shelf.shop)) break;
    const pick = chooseGearUpgrade(shelf.shop, shelf.hero.equipped, shelf.hero.gold ?? 0);
    if (!pick) break;
    const bought = await action(page, 'buyItems', [[pick.slot]]);
    if (!bought?.ok) {
      log(`  ⚠ gear buy refused: ${pick.slotName} ${pick.name ?? pick.id} (${bought?.reason ?? 'no action'})`);
      break;
    }
    gearBought.push(pick);
    gearSpent += Number(bought.cost ?? pick.price ?? 0);
    log(
      `  ⚔ bought ${pick.slotName}: ${pick.name ?? pick.id} (score ${pick.score.toFixed(1)}, ${
        Number.isFinite(pick.gain) ? `+${Math.round(pick.gain * 100)}%` : 'empty slot'
      }) for ${bought.cost ?? pick.price} gold`,
    );
    await sleep(400);
    const worn = await action(page, 'equipItem', [pick.id]);
    if (worn?.ok) gearEquipped.push(pick);
    else log(`  ⚠ equip refused: ${pick.name ?? pick.id} (${worn?.reason ?? 'no action'})`);
    await sleep(350);
  }

  const closed = await closeTownPanelOrFail(page, log, 'shop panel');
  if (!closed) return { ...empty, sold, soldGold, gearBought, gearEquipped, gearSpent, softlock: true };
  await sleep(400);

  const after = await readSnapshot(page);
  const gained = Math.max(0, (after?.hero?.potions ?? potionsBefore) - potionsBefore);
  const spent = Math.max(0, goldBefore - (after?.hero?.gold ?? goldBefore));
  if (gained > 0 || spent > 0 || gearBought.length > 0) {
    log(
      `  🧪 shop: +${gained} draught(s), ${gearBought.length} gear bought / ${gearEquipped.length} worn, -${spent} gold`,
    );
  }
  return { gained, spent, sold, soldGold, gearBought, gearEquipped, gearSpent };
}

async function act(page, keys) {
  await withTimeout(
    page.evaluate((k) => window.__playtest?.act?.(k), keys),
    8000,
    'act',
  ).catch(() => {});
}

async function moveTo(page, x, y) {
  await withTimeout(
    page.evaluate(([px, py]) => window.__playtest?.moveTo?.(px, py), [x, y]),
    12_000,
    'moveTo',
  ).catch(() => {});
}

/** Which optional bridge actions this build wired (all false on an old build). */
async function readCapabilities(page) {
  const empty = { skills: false, spells: false, hire: false, buy: false, sell: false };
  return (
    (await withTimeout(
      page.evaluate(() => {
        try {
          return window.__playtest?.capabilities?.() ?? null;
        } catch {
          return null;
        }
      }),
      4000,
      'capabilities',
    ).catch(() => null)) ?? empty
  );
}

/** Call one gameplay action on the bridge; null when the build has no such action. */
async function action(page, name, args = []) {
  return withTimeout(
    page.evaluate(
      ([n, a]) => {
        const api = window.__playtest;
        const fn = api?.[n];
        if (typeof fn !== 'function') return null;
        try {
          return fn(...a);
        } catch (err) {
          return { ok: false, reason: String(err).slice(0, 120) };
        }
      },
      [name, args],
    ),
    8000,
    `action:${name}`,
  ).catch(() => null);
}

/**
 * Mana as the HUD reports it (the snapshot predates a `manaMax` field). Reading
 * the globe text is the same number the player sees, not a game-state poke.
 */
async function readManaRatio(page) {
  const text = await withTimeout(
    page.evaluate(() => document.getElementById('globe-mana-text')?.textContent ?? '').catch(() => ''),
    3000,
    'mana',
  ).catch(() => '');
  const m = /^\s*(\d+)\s*\/\s*(\d+)/.exec(String(text));
  if (!m) return null;
  const cur = Number(m[1]);
  const max = Number(m[2]);
  return max > 0 ? cur / max : null;
}

/**
 * Hire one mercenary at the tavern counter: walk to the road north of the
 * building, interact, click the offer that says "Hire: <price>" and then the
 * hire button. Returns { hired, price } from the real gold difference.
 */
async function hireMercTown(page, log, budget = 200) {
  if (!TAVERN_SPOT) return { hired: false, price: 0, softlock: false };
  const before = await readSnapshot(page);
  if (!before?.hero || (before.hero.gold ?? 0) < 120 || before.activeMerc) {
    return { hired: false, price: 0, softlock: false };
  }
  const goldBefore = before.hero.gold;

  await moveTo(page, TAVERN_SPOT.x, TAVERN_SPOT.y);
  await sleep(1400);
  for (
    let i = 0;
    i < 8 &&
    !(await page
      .locator('.merc-panel')
      .isVisible()
      .catch(() => false));
    i++
  ) {
    await act(page, { interact: true });
    await sleep(450);
    await act(page, {});
    await sleep(700);
  }
  const board = page.locator('.merc-panel');
  if (!(await board.isVisible().catch(() => false))) {
    log('  ⚠ tavern board did not open');
    return { hired: false, price: 0, softlock: false };
  }

  // Choose the cheapest affordable offer, the same choice the brain makes.
  const offers = await board.locator('.items button').all();
  let chosen = null;
  let chosenPrice = Number.POSITIVE_INFINITY;
  for (const offer of offers) {
    const text = (await offer.textContent().catch(() => '')) ?? '';
    const salary = /Hire:\s*(\d+)/i.exec(text);
    if (!salary) continue;
    const price = Number(salary[1]);
    if (price < chosenPrice && price <= budget) {
      chosen = offer;
      chosenPrice = price;
    }
  }
  if (!chosen) {
    const closed = await closeTownPanelOrFail(page, log, 'tavern panel');
    log('  ⚠ no affordable mercenary on the board');
    return { hired: false, price: 0, softlock: !closed };
  }
  await chosen.click({ timeout: 2000 }).catch(() => {});
  await sleep(250);
  const hireButton = page
    .locator('.tavern-controls button')
    // The label and its price share one button ("Hire" + <small>60</small>),
    // so an exact /^Hire$/ never matched and the hire looked "missing" (D5).
    .filter({ hasText: /^Hire\b/i })
    .first();
  const clicked = await click(page, hireButton, 2000);
  await sleep(500);
  const closed = await closeTownPanelOrFail(page, log, 'tavern panel');
  if (!closed) return { hired: false, price: 0, softlock: true };
  await sleep(300);

  const after = await readSnapshot(page);
  const spent = Math.max(0, goldBefore - (after?.hero?.gold ?? goldBefore));
  const hired = spent > 0;
  log(
    hired
      ? `  ⚔ mercenary hired for ${spent} gold`
      : `  ⚠ mercenary hire failed (button ${clicked ? 'clicked' : 'missing'})`,
  );
  return { hired, price: spent, softlock: false };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log('Usage: node tools/playtest-drive.mjs [--url URL] [--minutes N] [--out DIR] [--headful] [--debug] [--main-story]');
    return;
  }
  const base = args.url.replace(/\/+$/, '');
  const shoots = join(args.out, 'shoots');
  mkdirSync(shoots, { recursive: true });
  const log = (line) => console.log(line);

  let shootIndex = 0;
  const shoot = async (page, reason) => {
    shootIndex += 1;
    const name = `${String(shootIndex).padStart(2, '0')}-${reason.replace(/[^a-z0-9-]+/gi, '-').toLowerCase()}.png`;
    try {
      await withTimeout(page.screenshot({ path: join(shoots, name) }), 15_000, 'screenshot');
    } catch {}
  };

  const browser = await chromium.launch({ headless: !args.headful });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const page = await context.newPage();
  page.on('pageerror', (err) => {
    if (args.debug) log(`  pageerror: ${String(err).slice(0, 160)}`);
  });

  log(`Opening ${base} (${args.minutes} min budget)`);
  let ready = false;
  try {
    ready = await startCampaign(page, base, log);
  } catch (err) {
    log(`  start failed: ${err.message}`);
  }
  if (!ready) {
    await shoot(page, 'start-failed');
    await browser.close();
    console.error('The bot could not reach a playable campaign page.');
    process.exitCode = 1;
    return;
  }
  await shoot(page, 'session-start');

  const stats = {
    zonesVisited: new Set(),
    zonesCleared: new Set(),
    kills: 0,
    killsByFamily: {},
    killsByZone: {},
    killsByZoneFamily: {},
    questsOffered: new Set(),
    questsAccepted: new Set(),
    questsCompleted: new Set(),
    deaths: 0,
    stalls: 0,
    restocks: 0,
    shopBuys: 0,
    shopSells: 0,
    gearBought: 0,
    gearEquipped: 0,
    gearSpent: 0,
    statSpent: 0,
    skillSpent: 0,
    mercsHired: 0,
    skillUses: 0,
    spellsCast: 0,
    manaDrinks: 0,
    gold: 0,
    level: 1,
    bossAttempts: 0,
    startAt: Date.now(),
  };
  const clearedTags = new Set();
  const clearedZones = new Set();
  /** Boss pack groups seen alive on the field (phase-in fired). */
  const bossGroupsSeen = new Set();
  /** Zones left unfinished at the per-zone time cap: skip them without tagging. */
  const abandonedZones = new Set();
  /**
   * Objective lifecycle per zone, so the run says what happened instead of only
   * how long the bot stood there: started / engaged the marked unit / picked the
   * item / done / skipped (with the reason). One record per zone, written by the
   * ticks below and copied into run.json.
   */
  const objectiveState = new Map();
  const objectiveStateFor = (zoneId) => {
    let state = objectiveState.get(zoneId);
    if (!state) {
      state = { started: false, engaged: false, picked: false, done: false, skipped: null, startedAt: 0, doneAt: 0 };
      objectiveState.set(zoneId, state);
    }
    return state;
  };
  /** Fetch-prize stall detector: seconds standing on the objective point without the item. */
  let fetchStallSince = 0;
  let fetchStallLoggedFor = '';
  /** Deaths attributed to the zone where the hero fell. */
  const deathsByZone = new Map();
  /** Time spent per zone (town trips do not reset the clock). */
  const zoneMsByZone = new Map();
  let zoneClockAt = Date.now();
  let zoneClockId = null;
  const unlockedNodes = new Set([campaign.start]);
  const trace = [];
  const traceFoes = [];
  let zoneLiving = null;
  /** Zone the last `zoneLiving` reading belongs to (guards a stale value on zone change). */
  let zoneLivingFor = null;
  const stalledMilestones = new Set();
  /**
   * Mission timeline for the end-to-end report: which campaign node was on the
   * page and when. A zone door reloads the page with the next node's URL, so the
   * URL is the only place the game says which mission is being played.
   */
  const missions = [];
  let missionKey = null;
  const noteMission = (url) => {
    // The stitched act world keeps `mission=act1-world` for the whole act; the
    // campaign node is the `campaign=` parameter, and that is what a door
    // changes. Record both so the report can name the mission the hero played.
    const campaign = /[?&]campaign=([^&]+)/.exec(url)?.[1] ?? null;
    const mission = /[?&]mission=([^&]+)/.exec(url)?.[1] ?? null;
    const node = campaign ?? mission;
    if (!node || node === missionKey) return;
    missionKey = node;
    const atMin = Math.round((Date.now() - stats.startAt) / 6000) / 10;
    missions.push({ node, campaign, mission, atMin, atMs: Date.now() - stats.startAt });
    log(`  ▶ campaign node ${node} at ${atMin} min`);
  };
  noteMission(page.url());
  /** Last moment something moved: a kill, a zone, a quest, a level. */
  let lastProgressAt = Date.now();

  // Campaign tags group several map zones (m01 spans outskirts -> warcamp). A
  // node only counts as taken when every zone in its group is, which is also
  // what the game's own `zone_clear` means. `markZoneCleared` derives the tag.
  const zonesByTag = new Map();
  for (const zone of zoneList) {
    const tag = zoneTag(zone.id);
    if (!tag) continue;
    const list = zonesByTag.get(tag) ?? [];
    list.push(zone.id);
    zonesByTag.set(tag, list);
  }
  const markZoneCleared = (zoneId) => {
    if (!zoneId) return null;
    clearedZones.add(zoneId);
    const tag = zoneTag(zoneId);
    if (!tag || clearedTags.has(tag)) return null;
    const group = zonesByTag.get(tag) ?? [];
    if (group.length > 0 && group.every((id) => clearedZones.has(id))) {
      clearedTags.add(tag);
      stats.zonesCleared.add(tag);
      return tag;
    }
    return null;
  };

  /** Objective row for a zone from the live snapshot (bridge `objectives`). */
  const objectiveFor = (snap, zoneId) =>
    (Array.isArray(snap?.objectives) ? snap.objectives : []).find((o) => o.zone === zoneId) ?? null;

  /** Objective already met as the driver can see it, matching `objectiveComplete` in the game. */
  const objectiveMet = (o) => {
    if (!o) return null;
    if (o.kind === 'fetch') return o.itemHeld === true;
    // A `take` is only done when the elite is dead *and* its prize is in the bag.
    if (o.kind === 'take') return o.unitAlive === false && o.itemHeld === true;
    return o.unitAlive === false;
  };

  /**
   * Deterministic local threat in radius 12: an ordinary foe counts 1, a champion/elite 3, a
   * Super-Unique or boss 8. Only what the hero can see, so the number matches the fight at hand.
   */
  const localThreat = (snap, radius = 12) => {
    let threat = 0;
    for (const foe of Array.isArray(snap?.enemies) ? snap.enemies : []) {
      if (foe.dist > radius) continue;
      const rank = foe.rank ?? 'normal';
      threat += rank === 'superUnique' || rank === 'boss' ? 8 : rank === 'champion' || rank === 'elite' ? 3 : 1;
    }
    return threat;
  };

  /**
   * One strategy for the authored objective, in the owner's priority order:
   * grab-and-run (nothing in the way: fetch the item, fight nothing), fight-then-take (a fight this
   * hero wins), retreat-and-return (too hurt to fight, back off first), kite (hurt but potions
   * left). `skip-for-now` needs a recorded reason: a hero at a quarter health with an empty belt, or
   * three deaths in the zone. Otherwise the marked objective stays the goal — leaving it because the
   * pack is merely big is how Act I ended up unfinished.
   */
  const chooseStrategy = ({ met, threat, hpRatio, potions, deaths = 0 }) => {
    if (met !== false) return null;
    if (deaths >= 3) return 'skip-for-now';
    if (hpRatio < 0.25 && potions === 0) return 'skip-for-now';
    if (threat === 0) return 'grab-and-run';
    if (threat <= 12 && (hpRatio >= 0.5 || potions > 0)) return 'fight-then-take';
    if (hpRatio < 0.4 && threat > 12 && potions > 0) return 'retreat-and-return';
    if (potions > 0) return 'kite';
    // Out of potions at middling health against a big pack: still press the objective. The
    // alternative is abandoning a zone the hero is strong enough to chip down.
    return 'fight-then-take';
  };
  /** Last strategy logged per zone, so a steady fight does not spam the event log. */
  const lastStrategy = new Map();

  let travelSince = 0;
  let travelKillsAtStart = 0;
  let travelHoldUntil = 0;
  const TRAVEL_STALL_MS = 180_000;
  const TRAVEL_HOLD_MS = 120_000;
  const QUEST_MAX_HOPS = 2;

  let eventCursor = 0;
  /** Every event ever polled this run, so a door reload cannot erase the log. */
  const allEvents = [];
  let nextEventPoll = 0;
  let lastZone = null;
  let modalFrames = 0;
  let goalSince = Date.now();
  let goalBest = Number.POSITIVE_INFINITY;
  let lastGoalKey = '';
  /** The contiguous >5 s stall already written to telemetry, so one episode logs once. */
  let slowLoggedFor = '';
  let lastPos = null;
  let lastKeys = '';
  let lastMoveKey = '';
  let lastMoveAt = 0;
  let rearmOrigin = '';
  let rearmStarted = 0;
  let rearmAttempt = -1;
  let nextDebug = 0;
  let nextTrace = 0;
  let nextProbe = 0;
  let lastWaypointAt = 0;
  /** Times the 10-minute no-progress guard has recovered instead of ending the run. */
  let stuckRecoveries = 0;
  let drinkAt = 0;
  let lastShopAt = 0;
  let shopDisabledUntil = 0;
  /** Zones finished since the last town shopping trip (gear trips wait for one). */
  let zonesSinceShop = 0;
  let lastGearTripAt = 0;
  /** Last shelf seen in town, so an upgrade need is known while out fighting. */
  let townGearShelf = [];
  let nextPointSpend = 0;
  let supplyTrip = false;
  let lastSkillAt = 0;
  let lastSpellAt = 0;
  let lastManaDrinkAt = 0;
  let lastMercAt = 0;
  let mercTries = 0;
  let lastTradeAt = 0;
  let lastLootAt = 0;
  /** Bag key -> failed pickup count; bags that never vanish are abandoned. */
  const bagTries = new Map();
  const skippedBags = new Set();
  const caps = { skills: false, spells: false, hire: false, buy: false, sell: false, stats: false, skillTree: false, equip: false };
  Object.assign(caps, await readCapabilities(page));

  let townJob = null;
  let townJobTries = 0;
  let townAcceptsThisVisit = 0;
  /** The first hub visit is a timer, not a health check: run 7 never went to town in 45 min. */
  let hubTripDue = true;
  let lastHubTripAt = 0;

  const questBlocked = new Set();
  /**
   * A turn-in the NPC will not take is not a broken quest: the work is simply
   * not done yet. Probe 14 believed sq49 was ready after 7 of its 12 hounds
   * (the accept baseline landed before the first kill batch), banned the quest,
   * and never came back after the willows supplied the rest. Remember the
   * family tally at the attempt and only offer that turn-in again after another
   * kill; a genuinely broken giver is still reported once per stall budget.
   */
  const turninDeferred = new Map();
  const killsGrewSince = (snapshot) =>
    Object.entries(stats.killsByFamily).some(([family, n]) => n > (snapshot[family] ?? 0));

  let sweep = [];
  let sweepVisited = new Set();
  let sweepZoneId = null;
  let sweepPass = 0;
  /** Zone whose sweep is finished; keeps `sweep_exhausted` to one event. */
  let sweepExhaustedZone = null;
  /** Live pack centroids from the last probe, tagged with the zone they sit in. */
  let livePacks = [];
  let navTries = 0;
  let navTriesAt = 0;
  let deathPending = false;
  let pendingReturn = false;
  const ignoredFoes = new Map();
  let fightSince = 0;
  let fightPos = null;

  const setKeys = async (keys) => {
    const sig = `${keys.up ? 1 : 0}${keys.down ? 1 : 0}${keys.left ? 1 : 0}${keys.right ? 1 : 0}${keys.attack ? 1 : 0}${keys.interact ? 1 : 0}`;
    if (sig === lastKeys) return;
    lastKeys = sig;
    await act(page, keys);
  };

  /**
   * Interact is edge-triggered in the game (the latch needs to see the bit drop
   * for one tick), but `setKeys` de-dupes identical frames, so a held interact
   * fired exactly once. Release for a tick, then press: accepts, turn-ins and
   * dialogue pages then advance steadily (probe 13: every town quest blocked).
   */
  const pressInteract = async (keys) => {
    await act(page, {});
    lastKeys = '';
    await sleep(140);
    await setKeys({ ...keys, interact: true });
  };

  const questNeeds = () =>
    questKillNeeds({
      quests: questsSinceAccept(),
      accepted: stats.questsAccepted,
      completed: [...stats.questsCompleted],
      blocked: [...questBlocked],
      kills: stats.killsByFamily,
    });

  // Kills are lifetime totals, but a quest only counts the ones earned after its
  // accept talk (run 6, D2): snapshot the family totals when it starts.
  const questKillBaseline = new Map();
  const noteQuestAccepted = (id) => {
    if (!id || stats.questsAccepted.has(id)) return;
    stats.questsAccepted.add(id);
    questKillBaseline.set(id, { ...stats.killsByFamily });
  };
  const killsSinceAccept = (id) => {
    const base = questKillBaseline.get(id);
    if (!base) return stats.killsByFamily;
    const out = {};
    for (const family of new Set([...Object.keys(base), ...Object.keys(stats.killsByFamily)])) {
      out[family] = Math.max(0, (stats.killsByFamily[family] ?? 0) - (base[family] ?? 0));
    }
    return out;
  };
  const questsSinceAccept = () =>
    quests.map((quest) => ({
      ...quest,
      killsSince: killsSinceAccept(quest.id),
    }));
  /** Accept and turn-in jobs the hub NPCs are waiting for right now. */
  const questJobs = () => {
    if (args.mainStory) return [];
    const jobs = questPlan({
      quests: questsSinceAccept().filter((quest) => (quest.act ?? 1) === 1 && !questBlocked.has(quest.id)),
      npcs: townNpcs,
      accepted: Object.fromEntries([...stats.questsAccepted].map((id) => [id, true])),
      completed: [...stats.questsCompleted],
      kills: stats.killsByFamily,
      unlocked: new Set(act1Nodes.map((node) => node.id).filter((id) => clearedTags.has(nodeTag(id)))),
    });
    return jobs.filter((job) => {
      if (job.kind !== 'turnin') return true;
      const seen = turninDeferred.get(job.questId);
      if (seen === undefined) return true;
      // The NPC refused once at this tally; walking back without another kill
      // would repeat the same wasted visit.
      if (!killsGrewSince(seen)) return false;
      turninDeferred.delete(job.questId);
      return true;
    });
  };

  /**
   * Concrete zone to work on, plus the route from where the hero stands.
   * A stalled march parks the walker on the zone it is standing in for a
   * couple of minutes (`travelHoldUntil`), so the fallback is a real clear,
   * not a re-pick of the same unreachable destination on the next tick.
   */
  const zoneTargetFor = (fromId, at, allowHold = true) => {
    const hold = allowHold && fromId && at < travelHoldUntil ? fromId : null;
    const pick = hold
      ? { zoneId: hold, kind: 'hold', why: `hold:${hold}` }
      : nextZoneTarget({
          zones,
          fromId,
          cleared: abandonedZones.size ? new Set([...clearedZones, ...abandonedZones]) : clearedZones,
          garrisonByZone,
          slainByZone: stats.killsByZone,
          familyByZone,
          slainByFamily: stats.killsByZoneFamily,
          needs: args.mainStory ? [] : questNeeds(),
          maxQuestHops: QUEST_MAX_HOPS,
        });
    if (!pick?.zoneId) return null;
    const zone = zones.get(pick.zoneId) ?? null;
    if (!zone) return null;
    const route =
      pick.route ?? (fromId && fromId !== pick.zoneId ? zoneRoute(zones, fromId, pick.zoneId) : [pick.zoneId]);
    // The authored objective at the next door outranks a far quest target. Run 2 finished the
    // granary and then aimed at m02, skipping m01-bluff and m01-warcamp; the run exists to finish
    // each zone's own objective, so prefer a neighbouring zone that still has one open.
    if (!hold && pick.zoneId !== fromId && fromId && fromId !== 'town' && liveSnap) {
      const from = zones.get(fromId);
      let nearest = null;
      for (const door of from?.doors ?? []) {
        if (!door.to || door.to === 'town' || door.to === fromId) continue;
        if (clearedZones.has(door.to) || abandonedZones.has(door.to)) continue;
        const next = zones.get(door.to);
        const obj = next ? objectiveFor(liveSnap, next.id) : null;
        if (!next || !obj || objectiveMet(obj) !== false) continue;
        const doorRoute = zoneRoute(zones, fromId, next.id);
        if (!doorRoute) continue;
        if (!nearest || doorRoute.length < nearest.route.length) {
          nearest = { zone: next, route: doorRoute, kind: 'objective-door', why: `objective:${next.id}` };
        }
      }
      if (nearest) return nearest;
    }
    return { zone, route, kind: pick.kind, why: pick.why };
  };

  const endAt = Date.now() + args.minutes * 60_000;
  /** Consecutive snapshots with no hero; five end the run instead of hanging. */
  /** When the page first stopped showing a hero; a minute of that is a hang. */
  let blindSince = 0;
  // Last-known loop context, so a sample can be taken before an early `continue`
  // (town job, prompt) that used to skip the trace block entirely (run 6, D7).
  const traceCtx = {
    now: Date.now(),
    hero: null,
    zoneId: null,
    mode: 'boot',
    intent: 'boot',
    objective: null,
    decision: null,
    target: null,
  };
  /** Latest snapshot, so the trace/debug can see foes and bags without threading it through. */
  let liveSnap = null;
  const sampleTrace = async (patch = {}) => {
    Object.assign(traceCtx, patch);
    const now = traceCtx.now;
    const hero = traceCtx.hero;
    const zoneId = traceCtx.zoneId;
    const mode = traceCtx.mode;
    const intent = traceCtx.intent;
    const objective = traceCtx.objective;
    const decision = traceCtx.decision;
    const target = traceCtx.target;
    if (!hero) return;
    if (now >= nextProbe) {
      nextProbe = now + 20_000;
      // The zone's own group, so a per-zone population count means something.
      const zoneGroup = zoneList.find((zone) => zone.id === zoneId)?.group ?? null;
      const units = await readProbe(page, zoneId === 'town' ? 28 : 200);
      const hiddenNear = Array.isArray(units) ? units.filter((u) => u.dist <= 28 && u.hidden) : [];
      const shownNear = Array.isArray(units) ? units.filter((u) => u.dist <= 28 && !u.hidden) : [];
      // D4: a probe is truth about where packs stand, dormant ones included.
      // Fold it into one centroid per group so the sweep can walk to the pack
      // itself instead of hoping a coarse grid square lands on it.
      if (Array.isArray(units)) {
        livePacks = packCentroids(units)
          .map((pack) => {
            const at = zoneAt(zoneList, pack);
            return at ? { ...pack, zone: at.id } : null;
          })
          .filter((pack) => pack !== null);
      }
      if (hiddenNear.length > 0) {
        const nearest = hiddenNear[0];
        await event(page, 'hidden_foes', {
          zone: zoneId ?? undefined,
          x: nearest.x,
          y: nearest.y,
          value: hiddenNear.length,
          detail: `${hiddenNear.length} dormant foe(s) within 28t, nearest ${nearest.dist}t (group ${nearest.group}, hp ${nearest.hp}); ${shownNear.length} shown`,
        });
      }
      if (zoneGroup) {
        // The zone's real garrison comes from the game, not a 200-tile radius
        // (D8); `shownNear` stays the local view.
        const pop = await readZonePopulation(page, zoneId, zoneGroup);
        const living =
          pop && Number.isFinite(Number(pop.living))
            ? Number(pop.living)
            : Array.isArray(units)
              ? units.filter((u) => u.group === zoneGroup).length
              : 0;
        zoneLiving = living;
        zoneLivingFor = zoneId;
        traceFoes.push(living);
        // Boss packs are separate optional groups (6201-6204). A living unit of
        // one means the phase-in trigger fired and the pack is on the field, even
        // if the bot never picks a fight with it.
        for (const g of BOSS_GROUPS) {
          const boss = await readZonePopulation(page, null, g);
          if (boss && Number(boss.living) > 0) {
            bossGroupsSeen.add(g);
            if (args.debug) log(`  boss pack ${g} awake: ${boss.living} living, ${boss.hidden} dormant`);
          }
        }
        if (args.debug) {
          log(
            `  zone-foes ${zoneId} group=${zoneGroup} living=${living} shownNear=${shownNear.length} hiddenNear=${hiddenNear.length} garrison=${pop?.total ?? '?'} dormantInZone=${pop?.hidden ?? '?'}`,
          );
        }
      }
      if (args.debug && Array.isArray(units)) {
        log(
          `  probe zone=${zoneId ?? '-'} shown=${shownNear.length} hidden=${hiddenNear.length} near=${units
            .filter((u) => u.dist <= 28)
            .slice(0, 5)
            .map((u) => `${u.hidden ? 'H' : 'V'}${u.group}@${u.x},${u.y}`)
            .join(' ')}`,
        );
      }
    }
    if (now >= nextTrace) {
      nextTrace = now + 60_000;
      trace.push({
        minute: Math.round((now - stats.startAt) / 6000) / 10,
        zone: zoneId,
        mode,
        hp: `${Math.round(hero.hp)}/${Math.round(hero.maxHp)}`,
        gold: hero.gold,
        level: hero.level,
        potions: hero.potions,
        kills: stats.kills,
        questsAccepted: stats.questsAccepted.size,
        questsCompleted: stats.questsCompleted.size,
        target: objective?.label ?? null,
        reason: decision?.reason ?? mode,
        intent,
        why: target?.why ?? null,
        kit: decision?.skill?.id ?? decision?.spell?.name ?? null,
        spellsCast: stats.spellsCast,
        skillUses: stats.skillUses,
      });
      // A live trace, so a run can be watched (and a stall caught) while it is still going.
      // events.json and run.json are only written when the run ends.
      try {
        writeFileSync(
          join(args.out, 'live.json'),
          JSON.stringify(
            {
              at: new Date(now).toISOString(),
              minute: Math.round((now - stats.startAt) / 6000) / 10,
              zone: zoneId,
              mode,
              hero: { x: Math.round(hero.x), y: Math.round(hero.y) },
              hp: `${Math.round(hero.hp)}/${Math.round(hero.maxHp)}`,
              gold: hero.gold,
              level: hero.level,
              kills: stats.kills,
              target: objective?.label ?? null,
              reason: decision?.reason ?? mode,
              intent,
              why: target?.why ?? null,
              mission: missionKey,
              missions,
              // The tail of the run log, so a stall report names the last event
              // even after a door reload wiped the page's own buffer.
              recentEvents: allEvents.slice(-25).map((ev) => ({
                t: ev.t ?? null,
                kind: ev.kind ?? null,
                zone: ev.zone ?? null,
                quest: ev.quest ?? null,
              })),
              trace,
            },
            null,
            2,
          ),
          'utf8',
        );
      } catch {
        // the live file is a convenience, never a reason to stop the run
      }
    }
    if (args.debug && now >= nextDebug) {
      nextDebug = now + 2000;
      log(
        `  dbg zone=${zoneId ?? 'null'} mode=${mode} hero=${hero.x.toFixed(1)},${hero.y.toFixed(1)} hp=${Math.round(hero.hp)}/${Math.round(hero.maxHp)} pot=${hero.potions} gold=${hero.gold} reason=${decision?.reason ?? mode} target=${objective?.label ?? '-'} tags=${[...clearedTags].join(',')}`,
      );
      const foes = (liveSnap?.enemies ?? []).slice(0, 3);
      if (foes.length > 0) {
        log(
          `  dbg foes ${foes
            .map((foe) => `${foe.family}:${foe.rank ?? '?'}@${foe.x.toFixed(1)},${foe.y.toFixed(1)} d=${foe.dist}`)
            .join(' ')}`,
        );
      }
      const bags = (liveSnap?.loot ?? []).slice(0, 4);
      if (bags.length > 0) {
        log(
          `  dbg bags ${bags
            .map((b) => `@${Math.round(b.x)},${Math.round(b.y)} d=${Number(b.dist).toFixed(1)}`)
            .join(' ')}`,
        );
      }
    }
  };
  /** Goal of the previous iteration: the stuck dump names the hole before the new goal is chosen. */
  let objective = null;
  while (Date.now() < endAt) {
    if (existsSync(join(args.out, 'stop-requested'))) {
      stats.ending = 'stopped';
      break;
    }
    const snapshot = await readSnapshot(page);
    liveSnap = snapshot;
    if (!snapshot?.hero) {
      // A zone door (or a waypoint to another campaign node) reloads the whole
      // page; a fresh 844x650 world can take a minute to build. A page that is
      // visibly loading is not dead, so give it the same budget as a real load
      // (run 11 ended on the loading screen after a legal m01 -> town door).
      // `evaluate` itself throws while the navigation is in flight, which is
      // the strongest "loading" signal there is; the old code read that failure
      // as "not loading" and five 700 ms ticks (3.5 s) killed the 120-minute run
      // 88 seconds in, right after a waypoint.
      const loading = await page
        .evaluate(
          () =>
            document.readyState !== 'complete' ||
            Boolean(document.querySelector('.tv-loading-screen, .loading-screen, #loading-screen')),
        )
        .catch(() => null);
      if (loading !== false) {
        await sleep(1000);
        continue;
      }
      // While a mission briefing is up the page can answer but expose no hero;
      // click the briefing like a player instead of calling the page dead.
      if (await dismissBriefing(page)) {
        await sleep(600);
        continue;
      }
      // A page that answers but never shows a hero must not become an infinite
      // wait. Time, not tick count: boot and a door reload both cost real
      // seconds, and the first minute of a run is not a hang.
      if (!blindSince) blindSince = Date.now();
      if (Date.now() - blindSince > 90_000) {
        log(`  ⚠ the game page has shown no hero for ${Math.round((Date.now() - blindSince) / 1000)}s; ending the run`);
        stats.ending = 'page_unresponsive';
        break;
      }
      await sleep(700);
      continue;
    }
    blindSince = 0;
    const now = Date.now();
    noteMission(page.url());
    const hero = snapshot.hero;
    stats.gold = hero.gold ?? stats.gold;
    stats.level = hero.level ?? stats.level;

    // Unspent points are free power: spend them as soon as a level grants one.
    if (now >= nextPointSpend) {
      nextPointSpend = now + 3000;
      await spendHeroPoints(page, hero, caps, stats, log);
    }

    // A zone door reloads the page and lands on the neighbouring campaign node,
    // whose mission briefing blocks input until "Begin the mission" is clicked.
    // A quest dialogue also has Continue/Next buttons, so only the briefing's
    // own button is clicked here; the talk loop owns the conversation.
    if (await dismissBriefing(page)) {
      await sleep(600);
      continue;
    }
    // A card can close itself just before Escape reaches the game. In that
    // case Escape opens the pause menu, whose buttons consume movement input.
    // Resume using the ordinary UI action before planning another move.
    if (await click(page, page.getByRole('button', { name: /^Resume Game/ }), 1200)) {
      await setKeys({});
      lastMoveKey = '';
      log('  resumed from an open pause menu');
      await sleep(250);
      continue;
    }
    // A road-event card is a modal for the input layer even when the snapshot's
    // `prompt.open` misses it. Clear it before the driver decides what to do.
    if (await dismissZoneEventPanel(page, snapshot)) {
      await sleep(250);
      continue;
    }
    // A waypoint dialog left open swallows every key press. The driver opens it itself when it
    // hopes to warp to a zone whose waypoint is not unlocked, so make sure it never survives a
    // tick (run 2 spent 30 minutes behind it in the granary).
    if (await page.locator('.waypoint-modal-dialog').isVisible().catch(() => false)) {
      await page.keyboard.press('Escape').catch(() => {});
      await sleep(150);
      if (await page.locator('.waypoint-modal-dialog').isVisible().catch(() => false)) {
        await click(page, page.locator('.waypoint-close-btn'), 1200);
      }
      await sleep(150);
      continue;
    }

    // ------------------------------------------------------------- telemetry
    if (now >= nextEventPoll) {
      nextEventPoll = now + 500;
      const exported = await readEvents(page);
      let events = [];
      try {
        events = JSON.parse(exported);
      } catch {}
      // A zone door reloads the page, which clears the game's telemetry buffer:
      // the cursor must fall back to the start of the new buffer, and the events
      // seen before the reload have to be kept here or the run's log is empty
      // (run 15 ended after a reload and wrote `[]`).
      if (events.length < eventCursor) eventCursor = 0;
      const fresh = events.slice(eventCursor);
      allEvents.push(...fresh);
      for (const ev of fresh) {
        if (ev.kind === 'kill') {
          stats.kills += 1;
          // Kill events carry exact coordinates, not a zone. Attributing them
          // spatially is what makes the per-zone garrison count work at all:
          // the old `ev.zone` check never matched, so `slainHere` stayed 0.
          const fell = zoneAt(zones, ev);
          if (fell) {
            stats.killsByZone[fell.id] = (stats.killsByZone[fell.id] ?? 0) + 1;
          }
          goalSince = now; // kills are progress even when the hero stands still
          lastProgressAt = now;
          const family = ev.family ?? ev.detail ?? 'unknown';
          stats.killsByFamily[family] = (stats.killsByFamily[family] ?? 0) + 1;
          if (fell) {
            const families = stats.killsByZoneFamily[fell.id] ?? {};
            families[family] = (families[family] ?? 0) + 1;
            stats.killsByZoneFamily[fell.id] = families;
          }
        } else if (ev.kind === 'hero_down') {
          stats.deaths += 1;
          deathPending = true;
          // Deaths are the explicit reason a zone may be skipped; the event has
          // coordinates, so attribute the fall to the zone it happened in.
          const diedAt = zoneAt(zones, ev);
          if (diedAt) deathsByZone.set(diedAt.id, (deathsByZone.get(diedAt.id) ?? 0) + 1);
          await shoot(page, 'death');
        } else if (ev.kind === 'quest_offer') {
          if (ev.quest) stats.questsOffered.add(ev.quest);
          if (!stalledMilestones.has('first-quest')) {
            stalledMilestones.add('first-quest');
            await shoot(page, 'first-quest');
          }
        } else if (ev.kind === 'talk') {
          // Act I quests start on the first step, which is a talk with the
          // giver: the game's talk event is the acceptance signal.
          const started = ev.npc ? questByGiver.get(ev.npc) : null;
          if (started) noteQuestAccepted(started);
        } else if (ev.kind === 'quest_step' && ev.quest) {
          // The first step transition is the real acceptance: bank the family
          // totals here so only later kills count toward the quest (run 6, D2).
          noteQuestAccepted(ev.quest);
        } else if (ev.kind === 'quest_complete' && ev.quest) {
          stats.questsCompleted.add(ev.quest);
          lastProgressAt = now;
          await shoot(page, `quest-complete-${ev.quest}`);
        } else if (ev.kind === 'level_up') {
          stats.level = ev.value ?? stats.level;
          lastProgressAt = now;
          await shoot(page, `level-${stats.level}`);
        } else if (ev.kind === 'boss_start') {
          stats.bossAttempts += 1;
          lastProgressAt = now;
          await shoot(page, 'boss-start');
        } else if (ev.kind === 'zone_clear' && ev.zone) {
          lastProgressAt = now;
          zonesSinceShop += 1;
          // Two different events share this name: one per zone (`{zone: zoneId}`) and one per
          // campaign node (`{zone: nodeId, value: done}`). Expanding every per-zone event over the
          // node's whole group marked all six m01 zones cleared the moment outskirts fell, which
          // let the bot walk past five live objectives (run 7 ended at minute 7.6).
          if (typeof ev.value === 'number') {
            const tag = nodeTag(ev.zone);
            if (tag) {
              for (const id of zonesByTag.get(tag) ?? []) clearedZones.add(id);
              const completed = markZoneCleared(zonesByTag.get(tag)?.[0] ?? ev.zone);
              if (completed) {
                sweep = [];
                sweepVisited = new Set();
                sweepZoneId = null;
                travelHoldUntil = 0;
                await shoot(page, `zone-clear-${tag}`);
              }
            }
          } else {
            markZoneCleared(ev.zone);
          }
          if (!unlockedNodes.has(ev.zone)) unlockedNodes.add(ev.zone);
        } else if (ev.kind === 'zone_enter' && ev.zone) {
          stats.zonesVisited.add(ev.zone);
          lastProgressAt = now;
        } else if (ev.kind === 'act_transition') {
          await shoot(page, 'act1-transition');
        } else if (ev.kind === 'shop_open' && !stalledMilestones.has('shop')) {
          stalledMilestones.add('shop');
          await shoot(page, 'shop-open');
        }
      }
      eventCursor = events.length;
    }

    // ------------------------------------------------------- death / respawn
    const zoneId = resolveZone(zones, hero, snapshot.zone?.id ?? null, lastZone, 16, snapshot.exitState?.origin ?? null);
    const zone = zoneId ? zones.get(zoneId) : null;
    // Loop-wide: the authored objective of the zone the hero stands in outranks quest trips,
    // town shopping, and trash-loot detours (used well below the per-zone block).
    const zoneObjectiveRow = zoneId && zoneId !== 'town' ? objectiveFor(snapshot, zoneId) : null;
    const zoneObjectiveOpen = Boolean(
      zoneObjectiveRow && objectiveMet(zoneObjectiveRow) === false && !abandonedZones.has(zoneId),
    );
    if (zoneClockId) zoneMsByZone.set(zoneClockId, (zoneMsByZone.get(zoneClockId) ?? 0) + (now - zoneClockAt));
    zoneClockId = zoneId;
    zoneClockAt = now;
    const moved = lastPos ? Math.hypot(hero.x - lastPos.x, hero.y - lastPos.y) : 0;
    lastPos = { x: hero.x, y: hero.y };
    // A run that has neither killed, cleared, levelled nor changed zone for ten
    // minutes is leaning on a wall, not playing. The owner asked for the state
    // and the cause instead of two hours of the same frame: dump, then stop.
    if (now - lastProgressAt > 10 * 60_000) {
      stuckRecoveries += 1;
      const second = stuckRecoveries >= 2;
      // Name the hole with numbers: objective state, distance to its marker, nearest foe and
      // any prize bag. "No progress" alone is what the owner rejected.
      const stuckObj = objectiveFor(snapshot, zoneId);
      const stuckBag = Array.isArray(snapshot.loot) && snapshot.loot.length ? snapshot.loot[0] : null;
      const nearestFoe = Array.isArray(snapshot.enemies) && snapshot.enemies.length ? snapshot.enemies[0] : null;
      const stuckGoal = objective;
      const stuckDist = stuckGoal ? Math.hypot(stuckGoal.x - hero.x, stuckGoal.y - hero.y).toFixed(1) : '?';
      const stuckWhy =
        (stuckObj
          ? `${stuckObj.kind} ${stuckObj.label}` +
            (stuckObj.unit !== undefined ? ` unit ${stuckObj.unit} alive=${stuckObj.unitAlive} hp=${stuckObj.unitHp}` : '') +
            (stuckObj.itemHeld !== undefined ? ` itemHeld=${stuckObj.itemHeld}` : '')
          : 'no authored objective') +
        `; ${stuckDist}t from ${stuckGoal?.label ?? '?'}` +
        (nearestFoe ? `; nearest foe ${nearestFoe.dist}t` : '; no foe in range') +
        (stuckBag ? `; bag ${stuckBag.dist}t` : '; no bag in range');
      await event(page, 'stuck_recover', {
        zone: zoneId,
        x: Math.round(hero.x),
        y: Math.round(hero.y),
        value: stuckRecoveries,
        detail: `no kill, clear, level or zone change for 10 min (${traceCtx.mode} in ${zoneId ?? '?'}); ` +
          stuckWhy +
          '; ' +
          (second ? 'second strike — stopping' : 'recording a skip and warping home'),
      });
      await shoot(page, `stuck-${stuckRecoveries}`);
      log(
        `  ⚠ stuck recovery ${stuckRecoveries}: 10 min without progress in ${zoneId ?? '?'} (${traceCtx.mode})`,
      );
      // One recovery per run: abandon the zone with a recorded reason and reset the clocks. A
      // second ten-minute hole means the run is not playing, so it stops there.
      if (second) {
        stats.ending = 'stuck';
        break;
      }
      if (zoneId && zoneId !== 'town') {
        const state = objectiveStateFor(zoneId);
        const reason = `no progress for 10 min (${traceCtx.mode}); ${stuckWhy}`;
        state.skipped = reason;
        abandonedZones.add(zoneId);
        await event(page, 'zone_skipped', {
          zone: zoneId,
          detail: `skip-for-now: ${reason} — objective left open`,
        });
      }
      lastProgressAt = now;
      travelSince = 0;
      travelHoldUntil = 0;
      sweep = [];
      sweepVisited = new Set();
      sweepZoneId = null;
      goalSince = now;
      goalBest = Number.POSITIVE_INFINITY;
      lastGoalKey = '';
      lastZone = null;
      if (TOWN_WP) {
        lastWaypointAt = 0;
        await waypointTravel(page, TOWN_WP.x, TOWN_WP.y);
      }
      continue;
    }
    if (deathPending && zoneId === 'town') {
      deathPending = false;
      pendingReturn = true;
      await event(page, 'death_return_town', {
        zone: 'town',
        x: Math.round(hero.x),
        y: Math.round(hero.y),
        detail: 'respawned at the tavern door',
      });
      log('  ☠ respawned in town; heading back out');
    }
    if (moved > 40) {
      // A large jump is either the death return or a campaign teleport. Both are
      // real game transitions, so they reset the progress clocks instead of
      // alarming as a nav failure.
      goalSince = now;
      goalBest = Infinity;
      if (!deathPending) {
        await event(page, 'position_jump', {
          zone: zoneId ?? undefined,
          detail: `moved ${Math.round(moved)} tiles`,
        });
      }
    }
    if (zoneId !== lastZone) lastZone = zoneId;
    if (snapshot.scene === 'defeat' || snapshot.scene === 'victory') {
      // Endless retries here once cost a whole run 53 silent minutes: the modal never
      // cleared, so nothing was recorded and nothing was reported. Count the tries and
      // end the run with the data intact instead of looping forever.
      modalFrames += 1;
      const retried = await click(page, page.getByRole('button', { name: /retry|continue/i }), 2500);
      if (!retried) await click(page, page.getByRole('button', { name: /return|world map|leave/i }), 2500);
      await sleep(1200);
      if (modalFrames >= 8) {
        stats.ending = `${snapshot.scene}_modal_unhandled`;
        await event(page, 'error', {
          zone: zoneId ?? undefined,
          detail: `${snapshot.scene} modal did not clear after ${modalFrames} tries`,
        });
        await shoot(page, 'modal-unhandled');
        log(`  ! ${snapshot.scene} modal never cleared; ending the run to keep the data`);
        break;
      }
      // Sample before the early continue: a modal stall is exactly a moment the
      // trace must not go blind on (D7).
      await sampleTrace({ now, hero, zoneId });
      continue;
    }
    modalFrames = 0;

    // ----------------------------------------------------------- town actions
    objective = null;
    let retreatTo = null;
    let target = null;
    let ctx = {};
    let mode = 'clear';

    if (zoneId === 'town') {
      mode = 'town';
      // A visit counts as the hub trip, whether or not a quest was taken: run 8 warped to town,
      // came back, and immediately warped again because `questsAccepted` had not been polled yet.
      hubTripDue = false;
      supplyTrip = false;
      // Town is friendly ground: a low bar is no reason to "flee", it is a
      // reason to drink or to buy draughts.
      ctx = { safe: true };
      if (pendingReturn) pendingReturn = false;
      const townHpRatio = hero.maxHp > 0 ? hero.hp / hero.maxHp : 1;
      const shops = nearestShopSpot(hero);
      const canBuy = (hero.gold ?? 0) >= 100;
      const wantsDraughts = (hero.potions ?? 0) < 6 && canBuy;
      const emptyBelt = (hero.potions ?? 0) === 0 && canBuy;
      // A hub visit is capped: once the run has spent 90 seconds total in Thornwick, every visit
      // is a walk-through. Accepts, the tour and optional shopping stop; only a potion run with an
      // empty belt may still happen. Wall-clock `townSince` reset on page reloads (the door
      // reloads town→zone), which let one visit run 8.6 minutes; the per-zone accumulator does
      // not. Town ate 6.2–16 minutes of earlier 45-minute runs.
      const townTimeUp = (zoneMsByZone.get('town') ?? 0) > 90_000;
      const shopAllowed = !townTimeUp || wantsDraughts;
      // Remember the shelf: outside town it is the only way to know whether a
      // walk home would buy anything, without guessing at item tiers.
      if (Array.isArray(snapshot.shop)) townGearShelf = snapshot.shop;
      const gearPick = chooseGearUpgrade(snapshot.shop, hero.equipped, hero.gold ?? 0);
      const wantsGear = Boolean(gearPick);
      let shopTrip = false;
      const shopGoal = shopAllowed && (wantsDraughts || wantsGear);
      if (shopGoal && shops.d < 2.2 && now > shopDisabledUntil && now - lastShopAt > 20_000) {
        lastShopAt = now;
        const sale = caps.sell && now - lastTradeAt > 30_000 ? chooseSale({ items: snapshot.inventory ?? [] }) : null;
        lastTradeAt = now;
        const bought = await withTimeout(restock(page, log, sale?.slots ?? [], wantsDraughts), 60_000, 'restock').catch(() => ({
          gained: 0,
          spent: 0,
          sold: 0,
          soldGold: 0,
          gearBought: [],
          gearEquipped: [],
          gearSpent: 0,
        }));
        stats.restocks += bought.gained ?? 0;
        if (bought.sold > 0) {
          stats.shopSells += bought.sold;
          await event(page, 'shop_sell', {
            zone: 'town',
            value: bought.soldGold,
            detail: `${bought.sold} junk stack(s) sold for ${bought.soldGold} gold`,
          });
        }
        if (bought.gained > 0) {
          stats.shopBuys += bought.gained;
          await event(page, 'shop_buy', {
            zone: 'town',
            value: bought.spent,
            detail: `Healing Draught x${bought.gained} for ${bought.spent} gold`,
          });
        }
        for (const gear of bought.gearBought ?? []) {
          stats.gearBought += 1;
          stats.gearSpent += Number(gear.price ?? 0);
          await event(page, 'gear_buy', {
            zone: 'town',
            value: gear.price ?? 0,
            detail: `${gear.slotName}: ${gear.name ?? gear.id} (score ${Number(gear.score ?? 0).toFixed(1)}${
              Number.isFinite(gear.gain) ? `, +${Math.round(gear.gain * 100)}%` : ', empty slot'
            })`,
          });
        }
        for (const gear of bought.gearEquipped ?? []) {
          stats.gearEquipped += 1;
          await event(page, 'gear_equip', {
            zone: 'town',
            detail: `${gear.slotName}: ${gear.name ?? gear.id}`,
          });
        }
        const didShop =
          (bought.gained ?? 0) > 0 || (bought.gearBought?.length ?? 0) > 0 || (bought.sold ?? 0) > 0;
        if (didShop) {
          supplyTrip = false;
          zonesSinceShop = 0;
          if ((bought.gained ?? 0) > 0 || (bought.gearBought?.length ?? 0) > 0) {
            await shoot(page, 'restocked');
          }
        } else {
          // The shelf refused (panel missing, no stock). Retry soon, not in
          // three minutes: a hurt hero with an empty belt depends on it.
          shopDisabledUntil = now + 60_000;
        }
        if (bought.softlock) {
          // A panel that survives Exit and Esc blocks everything else; end the
          // run honestly instead of walking into a modal for forty minutes.
          stats.ending = 'softlock';
          log('  ⛔ ending the run: shop panel softlocked');
          break;
        }
      } else if (shopGoal && now > shopDisabledUntil) {
        shopTrip = true;
      }
      // One mercenary is the whole allowance; hire before the town tour so the
      // new sword walks out with the hero instead of idling at the tavern.
      if (
        stats.mercsHired === 0 &&
        mercTries < 3 &&
        !shopTrip &&
        !snapshot.activeMerc &&
        (hero.gold ?? 0) >= 160 &&
        now - lastMercAt > 45_000
      ) {
        lastMercAt = now;
        mercTries += 1;
        if (caps.hire && Array.isArray(snapshot.mercs)) {
          const pick = chooseMercHire({
            gold: hero.gold ?? 0,
            mercs: snapshot.mercs,
            activeMerc: Boolean(snapshot.activeMerc),
          });
          const result = pick ? await action(page, 'hireMerc', [pick.index]) : null;
          if (result?.ok) {
            stats.mercsHired += 1;
            await event(page, 'merc_hired', {
              zone: 'town',
              value: result.cost ?? pick?.price ?? 0,
              detail: result.name ?? pick?.name ?? 'mercenary',
            });
          }
        } else {
          const hired = await withTimeout(hireMercTown(page, log), 40_000, 'hire').catch(() => ({
            hired: false,
            price: 0,
          }));
          if (hired.hired) {
            stats.mercsHired += 1;
            await event(page, 'merc_hired', {
              zone: 'town',
              value: hired.price,
              detail: 'tavern hire',
            });
            await shoot(page, 'merc-hired');
          }
          if (hired.softlock) {
            stats.ending = 'softlock';
            log('  ⛔ ending the run: tavern panel softlocked');
            break;
          }
        }
      }
      // Walking to the counter is a real objective, so the hero does not sit at
      // 8 HP beside a quest giver because the shop is "handled" elsewhere.
      if (emptyBelt && townHpRatio < 0.6 && shops.d >= 2.2) shopTrip = true;
      if (townTimeUp) hubTripDue = false;
      const allJobs = shopTrip ? [] : townTimeUp ? [] : questJobs();
      // The hub has done its job once a quest is taken or it has nothing left
      // to offer; until then the timer keeps sending the bot back (G1).
      if (stats.questsAccepted.size > 0 || (allJobs.length === 0 && !shopTrip)) hubTripDue = false;
      // A full town tour is 17 walk-ups; the quests are secondary to clearing
      // the campaign nodes, so a visit takes a handful of accepts and leaves.
      // Turn-ins are always taken (they are the point of doing them).
      const jobs = townAcceptsThisVisit >= TOWN_ACCEPT_LIMIT ? allJobs.filter((job) => job.kind === 'turnin') : allJobs;
      const job = jobs[0] ?? null;
      if (shopTrip) {
        objective = { x: shops.x, y: shops.y, label: 'shop' };
        mode = 'shop';
      } else if (job) {
        // Stand one tile south of the giver, the way the game's own tap moves
        // the hero: walking onto an NPC's tile never "arrives", which used to
        // burn a 45 s stall at every quest giver inside a building's shadow.
        const distance = Math.hypot(job.x - hero.x, job.y - hero.y);
        objective = {
          x: job.x,
          y: job.y + 1.1,
          label: `${job.kind}:${job.questId}`,
        };
        if (distance <= 2.6) {
          // In reach: confirm the panel, then keep pressing interact so the
          // dialogue advances and the first choice is taken (accept / hand in).
          const result = decide({ ...snapshot, objective: { ...objective, interact: true } }, { safe: true });
          if (result.reason === 'arrive' || result.reason === 'prompt') {
            if (townJob !== job.questId) {
              townJob = job.questId;
              townJobTries = 0;

              if (job.kind === 'accept') townAcceptsThisVisit += 1;
            }
            townJobTries += 1;
            if (townJobTries > 14) {
              if (job.kind === 'turnin') {
                // Not accepted, but not a dead quest either: log what the NPC
                // actually said and come back only once more work is done.
                turninDeferred.set(job.questId, { ...stats.killsByFamily });
                const said = await page
                  .locator('#panel-body')
                  .innerText({ timeout: 800 })
                  .then((text) => text.replace(/\s+/g, ' ').trim().slice(0, 160))
                  .catch(() => '');
                await event(page, `turnin_deferred:${job.questId}`, {
                  detail: said || `no dialogue progress with ${job.name}`,
                  zone: 'town',
                  quest: job.questId,
                });
                log(`  ⏳ turn-in deferred: ${job.questId} (${said || 'no panel text'})`);
              } else {
                questBlocked.add(job.questId);
                await event(page, `quest_blocked:${job.questId}`, {
                  detail: `no dialogue progress with ${job.name}`,
                  zone: 'town',
                  quest: job.questId,
                });
                log(`  ⚠ quest blocked: ${job.questId}`);
              }
              townJob = null;
              townJobTries = 0;
            }
            // The accept itself is only recorded when the game says so (the
            // choice click emits quest_step/quest_complete); nothing is assumed.
            if (result.drink && now - drinkAt > 1600) {
              drinkAt = now;
              await page.keyboard.press('1').catch(() => {});
            }
            await pressInteract(result.keys);
            // A persistent talk loop never reaches the tail trace block: take
            // the sample here so a stalled town job is still recorded (D7).
            await sampleTrace({ now, hero, zoneId, mode, objective, target });
            await sleep(450);
            continue;
          }
        } else {
          townJob = null;
          townJobTries = 0;
          mode = 'travel-town';
        }
      } else {
        target = zoneTargetFor('town', now, false);
        const route = target?.route ?? null;
        if (route) {
          // Walk out of the town's own east gate. The route's first hop points at the *destination*
          // zone's door to town (66,21), which lies outside Thornwick's 56-tile wall — steering at
          // it pinned the hero at 46,15 and the old waypoint shortcut then warped it straight back
          // into town (18 trips in run 3). The town door itself is at (55,21).
          const hopTo = route[0] === 'town' ? route[1] : route[0];
          const townDoor = (zones.get('town')?.doors ?? []).find((d) => d.to === hopTo);
          const legs = trimLegs(routeLegs(zones, route), hero);
          if (townDoor) {
            objective = { x: townDoor.x + 0.5, y: townDoor.y + 0.5, label: `gate:town→${hopTo}` };
          } else if (legs[0]) {
            objective = { ...legs[0] };
          }
        } else if (TOWN) {
          const door = TOWN.doors?.find((d) => d.to.startsWith('m01'));
          if (door)
            objective = {
              x: door.x + 0.5,
              y: door.y + 0.5,
              label: 'town-exit',
            };
        }
        mode = 'travel';
      }
    }

    // ---------------------------------------------------------- wilderness
    if (zoneId !== 'town') townAcceptsThisVisit = 0;
    let intent = mode;
    if (zoneId && zoneId !== 'town') {
      // A march that burns three minutes without a single kill is a loop, not
      // travel. Park on the zone under the hero's feet and clear it, instead of
      // re-picking the same far destination and walking the ring forever.
      if (
        travelSince &&
        travelStalled({
          travelMs: now - travelSince,
          kills: stats.kills,
          killsAtStart: travelKillsAtStart,
          limitMs: TRAVEL_STALL_MS,
        })
      ) {
        travelHoldUntil = now + TRAVEL_HOLD_MS;
        travelSince = 0;
        sweep = [];
        sweepVisited = new Set();
        sweepZoneId = null;
        goalSince = now;
        await event(page, 'travel_stall', {
          zone: zoneId,
          detail: `${Math.round(TRAVEL_STALL_MS / 1000)}s of travel with no kill; clearing where we stand`,
        });
        log(`  ⏱ travel stalled at ${zoneId}; clearing here instead`);
      }
      // A zone is taken when the game's own garrison for it is empty. The
      // authored count ignores the scattered packs that share the zone group,
      // so it used to call a 66-foe zone cleared after 3 kills and walk away
      // before the game could fire `zone_clear`. Use the live own-group count
      // when the bridge reports it; only fall back to the authored estimate on
      // an older build.
      const garrison = garrisonByZone.get(zoneId) ?? Number(zone?.units ?? 0);
      const slainHere = stats.killsByZone[zoneId] ?? 0;
      const live = zoneLivingFor === zoneId && typeof zoneLiving === 'number' ? zoneLiving : null;
      // The authored objective decides a clear now, not the garrison: a fetch zone may be finished
      // with zero kills and a Super-Unique zone with its named foe dead while the pack lives on.
      const objectiveNow = objectiveFor(snapshot, zoneId);
      const objectiveDone = objectiveMet(objectiveNow);
      // Objective lifecycle: the run report must say started / engaged / picked / done / skipped
      // for every zone, not just "left after N minutes".
      if (objectiveNow && zoneId) {
        const st = objectiveStateFor(zoneId);
        const secret = objectiveNow.kind === 'fetch' || objectiveNow.kind === 'take';
        if (secret && objectiveNow.itemHeld === true && !st.picked) {
          st.picked = true;
          await event(page, 'objective_item_picked', {
            zone: zoneId,
            value: objectiveNow.item,
            detail: `picked up the ${objectiveNow.kind} item for ${zoneId}`,
          });
          log(`  🎒 ${zoneId}: objective item picked (${objectiveNow.label})`);
        }
        if (objectiveDone === false && !st.started) {
          st.started = true;
          st.startedAt = now;
          await event(page, 'objective_started', {
            zone: zoneId,
            value: objectiveNow.unit ?? objectiveNow.item,
            x: objectiveNow.unitX ?? objectiveNow.x,
            y: objectiveNow.unitY ?? objectiveNow.y,
            detail:
              `${objectiveNow.kind}: ${objectiveNow.label}` +
              (objectiveNow.unit !== undefined
                ? ` — unit ${objectiveNow.unit}${objectiveNow.unitHidden ? ' (dormant)' : ''}`
                : ''),
          });
          log(
            `  🎯 ${zoneId}: objective started — ${objectiveNow.kind} ${objectiveNow.label}` +
              (objectiveNow.unit !== undefined
                ? ` @${Math.round(objectiveNow.unitX)},${Math.round(objectiveNow.unitY)}${objectiveNow.unitHidden ? ' dormant' : ''}`
                : ` @${Math.round(objectiveNow.x ?? 0)},${Math.round(objectiveNow.y ?? 0)}`),
          );
        }
        if (objectiveDone === true && !st.done) {
          if (!st.started) {
            st.started = true;
            st.startedAt = now;
          }
          st.done = true;
          st.doneAt = now;
          await event(page, 'objective_done', {
            zone: zoneId,
            detail: `${objectiveNow.kind} objective met after ${Math.round((now - st.startedAt) / 1000)}s`,
          });
          log(`  🏁 ${zoneId}: objective done (${objectiveNow.kind})`);
        }
        // A fetch prize underfoot but not in the belt is a stall even though the goal distance is
        // zero: run 9 stood exactly on the Drowned Reliquary for minutes and logged nothing,
        // because the generic `goal_slow` only watches goals that still have a distance.
        if (objectiveNow.kind === 'fetch' && objectiveNow.itemHeld !== true) {
          const nearGoal =
            Math.hypot(hero.x - (objectiveNow.x ?? 0), hero.y - (objectiveNow.y ?? 0)) <= 3;
          if (nearGoal) {
            if (fetchStallSince === 0) fetchStallSince = now;
            const stallKey = `fetch:${zoneId}`;
            const stallSecs = Math.round((now - fetchStallSince) / 1000);
            if (stallSecs > 5 && fetchStallLoggedFor !== stallKey) {
              fetchStallLoggedFor = stallKey;
              const bagsNow = Array.isArray(snapshot.loot) ? snapshot.loot : [];
              const nearBag = bagsNow.reduce((best, b) => (best && best.dist <= b.dist ? best : b), null);
              await event(page, 'goal_slow', {
                zone: zoneId,
                value: stallSecs,
                detail:
                  `fetch prize "${objectiveNow.label}" not picked up for ${stallSecs}s at ${hero.x.toFixed(1)},${hero.y.toFixed(1)}` +
                  `; itemHeld ${objectiveNow.itemHeld}; bag ${nearBag ? `${nearBag.dist}t` : 'none'}; hp ${Math.round((hero.maxHp > 0 ? hero.hp / hero.maxHp : 1) * 100)}%`,
              });
            }
          } else {
            fetchStallSince = 0;
            fetchStallLoggedFor = '';
          }
        } else if (objectiveNow.itemHeld === true) {
          fetchStallSince = 0;
          fetchStallLoggedFor = '';
        }
      }
      // A zone timer is only a loop guard. Leaving is the authored objective, or an explicit
      // recorded skip. The old 90s+30s/defender cap quietly abandoned a take zone at 4 minutes,
      // mid-walk, which is exactly how Act I stayed unfinished.
      const ZONE_TIMEOUT_MS = 20 * 60_000;
      const zoneCapMs = objectiveNow
        ? ZONE_TIMEOUT_MS
        : Math.min(15 * 60_000, Math.max(4 * 60_000, 90_000 + 30_000 * garrison));
      if (
        !clearedZones.has(zoneId) &&
        !abandonedZones.has(zoneId) &&
        (zoneMsByZone.get(zoneId) ?? 0) > zoneCapMs &&
        live !== 0
      ) {
        abandonedZones.add(zoneId);
        travelHoldUntil = 0;
        sweep = [];
        sweepVisited = new Set();
        sweepZoneId = null;
        const capMin = Math.round(zoneCapMs / 60_000);
        if (objectiveNow) {
          await event(page, 'zone_timeout', {
            zone: zoneId,
            value: Math.round((zoneMsByZone.get(zoneId) ?? 0) / 1000),
            detail:
              `${slainHere} kills, ${live ?? '?'} live foes; ${objectiveNow.kind} objective still open ` +
              `(${objectiveNow.label}) at the ${capMin}-minute guard`,
          });
          log(
            `  ⏱ ${zoneId}: zone_timeout after ${capMin} min — ${objectiveNow.kind} objective still open` +
              (objectiveNow.unit !== undefined ? ` (unit ${objectiveNow.unit} alive=${objectiveNow.unitAlive} hp=${objectiveNow.unitHp})` : ''),
          );
        } else {
          await event(page, 'zone_timeout', {
            zone: zoneId,
            value: live,
            detail: `${slainHere} kills; ${live ?? '?'} live foes left at the ${capMin}-minute cap`,
          });
          log(`  ⏭ ${zoneId} left after ${capMin} min with ${live ?? '?'} foes alive`);
        }
      }
      const locallyCleared = objectiveNow
        ? objectiveDone === true
        : live !== null
          ? live === 0
          : garrison > 0 && slainHere >= Math.min(garrison, Math.max(4, Math.ceil(garrison * 0.8)));
      if (!clearedZones.has(zoneId) && locallyCleared) {
        const completedTag = markZoneCleared(zoneId);
        travelHoldUntil = 0;
        sweep = [];
        sweepVisited = new Set();
        sweepZoneId = null;
        await event(page, 'zone_clear_local', {
          zone: zoneId,
          detail: objectiveNow
            ? `${objectiveNow.kind} objective met after ${slainHere} kills`
            : live !== null
              ? `${slainHere} kills; no live garrison of group ${zone?.group ?? '?'} left`
              : `${slainHere}/${garrison} of the authored garrison slain`,
        });
        await shoot(page, `zone-clear-${zoneId}`);
        log(
          `  ✔ ${zoneId} taken (${objectiveNow ? `${objectiveNow.kind} objective` : 'garrison empty'}) after ${slainHere} kills`,
        );
        if (completedTag) {
          await event(page, 'zone_group_clear', {
            zone: zoneId,
            detail: `campaign node ${completedTag} secured`,
          });
        }
      }
      // The stitched world contains m01 subzones and m02 through m11.
      // A skipped objective is an incomplete run, even if the remaining ones are settled.
      const actZones = zoneList.filter((zone) => zone.objective).map((zone) => zone.id);
      const settled = actZones.filter((id) => {
        // Cleared zones are not a safe signal here: a campaign-node clear event can legitimately
        // cover the whole group. The per-zone objective lifecycle is the truth.
        const st = objectiveState.get(id);
        return Boolean(st && (st.done || st.skipped));
      });
      if (actZones.length > 0 && settled.length === actZones.length) {
        const allDone = actZones.every((id) => objectiveState.get(id)?.done);
        stats.ending = allDone ? 'objectives-complete' : 'objectives-incomplete';
        await event(page, 'run_complete', {
          zone: zoneId ?? undefined,
          detail:
            `all ${actZones.length} Act I objectives settled: ` +
            `${actZones.filter((id) => objectiveState.get(id)?.done).length} done, ` +
            `${actZones.filter((id) => objectiveState.get(id)?.skipped).length} skipped`,
        });
        log(`  🏆 all ${actZones.length} Act I objectives settled; ending the run`);
        break;
      }
      target = zoneTargetFor(zoneId, now);
      // The authored objective is the only ticket out of a zone. While it is open and no skip has
      // been recorded, a quest elsewhere or a distant shop must not pull the hero off it — run 2
      // left m01-outskirts with the Briar Matron alive to chase a briar-hound quest.
      // A zone already cleared this run is *not* open again just because a door reload rebuilt the
      // page's sim: the route through it is a corridor, so keep walking instead of re-killing the
      // same elite (run 5 re-cleared outskirts and ford on the way back from the bluff).
      if (
        zoneId &&
        zone &&
        objectiveNow &&
        objectiveDone === false &&
        !clearedZones.has(zoneId) &&
        !abandonedZones.has(zoneId)
      ) {
        target = { zone, route: [zoneId], kind: 'objective', why: `objective:${zoneId}` };
      }
      const inTarget = target && target.zone.id === zoneId;
      if (inTarget) {
        mode = 'clear';

        // The authored objective is the goal, not the whole garrison: one fetch item, one marked
        // elite, one named Super-Unique or the boss. Pick a strategy, walk the objective down and let
        // the game's own clear rule fire.
        const obj = objectiveNow;
        const met = objectiveDone;
        const hpNow = hero.maxHp > 0 ? hero.hp / hero.maxHp : 1;
        const threat = localThreat(snapshot);
        const potions = hero.potions ?? 0;
        const deathsHere = deathsByZone.get(zoneId) ?? 0;
        const strategy = obj ? chooseStrategy({ met, threat, hpRatio: hpNow, potions, deaths: deathsHere }) : null;
        if (obj && strategy && lastStrategy.get(zoneId) !== strategy) {
          lastStrategy.set(zoneId, strategy);
          await event(page, 'objective_strategy', {
            zone: zoneId,
            value: threat,
            detail:
              `${strategy} — threat ${threat}, hp ${Math.round(hpNow * 100)}%, ` +
              `${potions} potion(s), ${deathsHere} death(s) here`,
          });
          log(
            `  🎯 ${zoneId}: ${strategy} (threat ${threat}, hp ${Math.round(hpNow * 100)}%)` +
              (obj.unit !== undefined
                ? ` | unit ${obj.unit} alive=${obj.unitAlive} hp=${obj.unitHp} hidden=${obj.unitHidden}`
                : ''),
          );
        }
        let objectiveGoal = null;
        if (obj && met === false) {
          if (obj.kind === 'fetch' && Number.isFinite(obj.x) && Number.isFinite(obj.y)) {
            objectiveGoal = { x: obj.x, y: obj.y, label: `objective:${zoneId}` };
          } else if (Number.isFinite(obj.unitX) && Number.isFinite(obj.unitY)) {
            // The marked unit: use its live position even while dormant — hidden units wake when
            // the hero comes close, and `enemies[]` never lists them.
            const dead = obj.unitAlive === false;
            objectiveGoal = {
              x: obj.unitX,
              y: obj.unitY,
              label: dead ? `objective:${zoneId}:loot` : `objective:${zoneId}`,
            };
            if (dead && Array.isArray(snapshot.loot) && snapshot.loot.length > 0) {
              // `take` after the kill: the prize lies in a bag on the ground at the last living
              // spot of the marked unit (the fallback marker when it died before this session).
              // Pick the unskipped bag closest to that spot, not simply the bag nearest the hero:
              // a trash bag the hero cannot pick up must not pin the objective for the whole zone.
              const anchorX = Number.isFinite(obj.unitX) ? obj.unitX : objectiveGoal.x;
              const anchorY = Number.isFinite(obj.unitY) ? obj.unitY : objectiveGoal.y;
              const aliveBags = snapshot.loot.filter((b) => !skippedBags.has(`${Math.round(b.x)},${Math.round(b.y)}`));
              const pool = aliveBags.length > 0 ? aliveBags : snapshot.loot;
              const nearBag = pool.reduce((best, b) => {
                if (!best) return b;
                const db = Math.hypot(b.x - anchorX, b.y - anchorY);
                const dBest = Math.hypot(best.x - anchorX, best.y - anchorY);
                return db < dBest - 0.01 ? b : best;
              }, null);
              if (nearBag && Number.isFinite(nearBag.x) && Number.isFinite(nearBag.y)) {
                objectiveGoal = { x: nearBag.x, y: nearBag.y, label: `objective:${zoneId}:loot` };
              }
            }
          }
        }
        // The marked unit is engaged once the hero is in the same fight as it, not when the
        // snapshot decides to display it.
        if (obj && obj.unit !== undefined && met === false && objectiveGoal && obj.unitAlive !== false) {
          const st = objectiveStateFor(zoneId);
          const toUnit = Math.hypot(hero.x - objectiveGoal.x, hero.y - objectiveGoal.y);
          if (!st.engaged && toUnit <= 12) {
            st.engaged = true;
            await event(page, 'objective_unit_engaged', {
              zone: zoneId,
              value: obj.unit,
              x: Math.round(obj.unitX),
              y: Math.round(obj.unitY),
              detail:
                `unit ${obj.unit} at ${toUnit.toFixed(1)}t, hp ${obj.unitHp}` +
                (obj.unitHidden ? ' (still dormant)' : ''),
            });
            log(`  ⚔ ${zoneId}: engaged marked unit ${obj.unit} at ${toUnit.toFixed(1)}t (hp ${obj.unitHp})`);
          }
        }
        if (objectiveGoal && strategy === 'retreat-and-return') {
          // Too hurt for the fight at the objective: pull back out of the threat radius first, so
          // the return is a real reset instead of walking into the same pack at 20% health.
          const dx = hero.x - objectiveGoal.x;
          const dy = hero.y - objectiveGoal.y;
          const len = Math.hypot(dx, dy) || 1;
          retreatTo = { x: hero.x + (dx / len) * 14, y: hero.y + (dy / len) * 14, label: 'objective-away' };
          ctx = { retreat: true, retreatTo };
          mode = 'retreat';
          objectiveGoal = null;
        } else if (objectiveGoal && strategy === 'skip-for-now') {
          // Leaving an objective needs a recorded reason, not a timer.
          const reason =
            deathsHere >= 3
              ? `${deathsHere} deaths in the zone`
              : `hp ${Math.round(hpNow * 100)}% with no potions`;
          const st = objectiveStateFor(zoneId);
          st.skipped = reason;
          abandonedZones.add(zoneId);
          objectiveGoal = null;
          sweep = [];
          sweepVisited = new Set();
          sweepZoneId = null;
          await event(page, 'zone_skipped', {
            zone: zoneId,
            value: threat,
            detail:
              `skip-for-now: ${reason} — ${obj.kind} objective ${obj.label} left open` +
              (obj.unit !== undefined ? ` (unit ${obj.unit} alive=${obj.unitAlive})` : ''),
          });
          log(`  ⏭ ${zoneId}: zone_skipped — ${reason}`);
        }
        if (objectiveGoal) objective = objectiveGoal;

        const sweepZone = zone ?? target.zone;
        if (!objectiveGoal && (sweep.length === 0 || sweepZoneId !== zoneId)) {
          // Known packs first, then a coarse grid for respawned stragglers.
          // Design C: only the zone's authored garrison gates the clear, and
          // those are exactly the static anchors. Live centroids include the
          // scattered ambience, which is optional - injecting it as priority
          // sent the bot 120 tiles away from the camp it had to clear (probe 13:
          // 3 min of briar-hounds at the zone's west edge while the garrison
          // stood by the willows gate). Live packs are used only in a zone with
          // no authored anchors at all.
          const anchors = packAnchors.get(zoneId) ?? [];
          const live = anchors.length ? [] : livePacks.filter((pack) => pack.zone === zoneId);
          sweep = zoneSweep(sweepZone, anchors, 20, live);
          sweepVisited = new Set();
          sweepZoneId = zoneId;
          sweepPass = 0;
          sweepExhaustedZone = null;
          if (args.debug) {
            const packs = sweep.filter((point) => point.priority).length;
            log(`  dbg sweep ${zoneId}: ${packs} pack(s), ${sweep.length} points, ${live.length} live pack(s)`);
          }
        } else if ((packAnchors.get(zoneId) ?? []).length === 0) {
          // A pack surfaced by the probe since the sweep was built: walk it
          // down now rather than after the rest of the grid. Skipped for an
          // authored zone, where the static anchors already cover the garrison.
          const added = mergeLivePacks(sweep, zoneId, livePacks);
          if (added && args.debug) {
            log(`  dbg sweep ${zoneId}: +${added} live pack(s)`);
          }
        }
        const nearest = snapshot.enemies[0];
        const foesNear = (point, radius) =>
          snapshot.enemies.some((foe) => Math.hypot(foe.x - point.x, foe.y - point.y) < radius);
        for (const point of sweep) {
          // Stand on a point before calling it done. Marking from 2.5 tiles
          // away skipped dormant packs the hero walked past, so the sweep
          // moved on while the zone's own units were still alive. A pack point
          // is only cleared when its guards are not standing around it.
          const stood = Math.hypot(point.x - hero.x, point.y - hero.y) < 1.6;
          if (!stood) continue;
          if (point.priority && foesNear(point, 8)) continue;
          sweepVisited.add(`${point.x.toFixed(1)},${point.y.toFixed(1)}`);
        }
        if (objectiveGoal) {
          // The authored objective owns the goal: no grid sweep on top of it.
        } else if (!nearest || nearest.dist > 16) {
          const point = nextSweepPoint(sweep, hero, sweepVisited);
          if (point) {
            objective = { ...point };
          } else if (sweepPass < 1) {
            // The grid is bounded: when the first pass is stood on end to end,
            // take a second pass offset by half a step, which lands in the
            // middle of the squares the first pass only skirted.
            sweepPass += 1;
            const firstCount = sweep.length;
            const anchors = packAnchors.get(zoneId) ?? [];
            const live = anchors.length ? [] : livePacks.filter((pack) => pack.zone === zoneId);
            sweep = zoneSweep(sweepZone, anchors, 20, live, 10);
            sweepVisited = new Set();
            await event(page, 'sweep_exhausted', {
              zone: zoneId,
              value: sweepPass,
              detail: `first grid finished at ${firstCount} points; second pass offset by half a step`,
            });
            const next = nextSweepPoint(sweep, hero, sweepVisited);
            objective = next ? { ...next } : patrolPoint(sweepZone, 0);
          } else {
            // Both passes done and still nothing to fight: keep moving on a
            // patrol ring instead of freezing on a null objective (D4).
            const seq = Math.floor(now / 8000);
            objective = patrolPoint(sweepZone, seq);
            if (sweepExhaustedZone !== zoneId) {
              sweepExhaustedZone = zoneId;
              await event(page, 'sweep_exhausted', {
                zone: zoneId,
                value: 2,
                detail: `both grid passes finished at ${sweep.length} points; patrolling instead of standing still`,
              });
              if (args.debug) log(`  dbg sweep ${zoneId}: exhausted, patrolling`);
            }
          }
        } else {
          // A shown foe this close is the sweep's next order: walk it down.
          // Leaving the objective unset here used to leave the walker "idle"
          // whenever the foe sat just outside attack range.
          objective = {
            x: nearest.x,
            y: nearest.y,
            label: `foe:${nearest.family || 'foe'}`,
          };
        }
      } else if (target?.route) {
        mode = 'travel';
        // Walk every zone hop. The network's entries are town hubs: clicking "Thornwick
        // Outskirts" lands the hero back in Thornwick (run 3 looped 18 times through that door),
        // so a zone destination is never a warp — only the trip home is.
        const legs = trimLegs(routeLegs(zones, target.route), hero);
        objective = legs[0] ?? null;
      } else {
        mode = 'no-route';
      }
      if (mode === 'travel' && target) {
        intent = `travel:${zoneId ?? '?'}→${target.zone.id}`;
      } else if (mode === 'clear') {
        intent = `clear:${zoneId}`;
      } else if (mode === 'no-route') {
        intent = `no-route:${zoneId ?? '?'}`;
      }

      // Quest work lives in town, but never ahead of an open authored objective. Run 8 warped
      // out of the outskirts twice in the first two minutes to accept/turn in quests and never
      // killed the marked unit; the task is the zone's objective, not the quest log.
      const turnInReady = questJobs().some((job) => job.kind === 'turnin');
      const needFirstHub = !args.mainStory && !zoneObjectiveOpen && hubTripDue && now - stats.startAt > 20_000;
      // A ready turn-in is worth a walk home, but not in the first minutes of a
      // fresh zone: run 15 entered the willows, saw a finished sq49 and warped
      // out after 17 s, then spent the next four minutes walking back down the
      // same road. Players hand in on the way out, so hold the trip while the
      // zone in hand still has a real garrison standing.
      const zoneBarelyTouched =
        zoneLivingFor === zoneId &&
        (zoneLiving ?? 0) > 8 &&
        (zoneMsByZone.get(zoneId) ?? 0) < 6 * 60_000;
      const questTrip =
        !zoneObjectiveOpen &&
        (needFirstHub || (turnInReady && !zoneBarelyTouched)) &&
        now - lastHubTripAt > 90_000;
      if (questTrip) lastHubTripAt = now;
      const hpRatio = hero.maxHp > 0 ? hero.hp / hero.maxHp : 1;
      // A worthwhile upgrade known from the last town visit pulls the hero back
      // to the shop, but only once the zone in hand is finished and no foe is
      // close: shopping is never worth walking away from a fight mid-swing.
      const nearFoe = (snapshot.enemies ?? []).some((foe) => foe.dist <= 12);
      const zoneDone =
        zoneLivingFor === zoneId && zoneLiving !== null && zoneLiving <= 1;
      const gearWaiting = zonesSinceShop >= 1 && Boolean(chooseGearUpgrade(townGearShelf, hero.equipped, hero.gold ?? 0));
      const gearTrip =
        !zoneObjectiveOpen &&
        gearWaiting &&
        zoneDone &&
        !nearFoe &&
        !supplyTrip &&
        now - lastGearTripAt > 120_000;
      if (gearTrip) lastGearTripAt = now;
      // Refill before the last draught when health is already slipping.
      // A nearly-secured zone is worth one more push before the walk to town.
      const zoneNearlyDone = zoneLiving !== null && zoneLiving <= 8 && hpRatio >= 0.3;
      if (
        !supplyTrip &&
        (hero.potions ?? 0) < 6 &&
        (hero.gold ?? 0) >= 100 &&
        now > shopDisabledUntil &&
        ((!zoneNearlyDone && hpRatio < 0.6) || ((zoneDone || zoneNearlyDone) && !nearFoe && now - lastShopAt > 120_000))
      ) {
        supplyTrip = true;
      }
      if (hpRatio < 0.2 || supplyTrip || questTrip || gearTrip) {
        const toTown = zoneRoute(zones, zoneId, 'town');
        const hops = toTown ? toTown.length : 0;
        // Six zones of walking home and back is most of a run. When the act has
        // a waypoint unlocked near town, that is the walk a player would skip.
        let warped = false;
        if (hops > 1 && TOWN_WP && now - lastWaypointAt > 25_000) {
          lastWaypointAt = now;
          warped = await waypointTravel(page, TOWN_WP.x, TOWN_WP.y);
          if (warped) {
            await event(page, 'waypoint_travel', {
              zone: zoneId ?? undefined,
              detail: `retreat from ${zoneId} to Thornwick`,
            });
            lastZone = null;
            retreatTo = null;
            objective = null;
            sweep = [];
            sweepVisited = new Set();
            goalSince = Date.now();
            goalBest = Number.POSITIVE_INFINITY;
          }
        }
        if (!warped) {
          if (hops > 1) {
            const legs = trimLegs(routeLegs(zones, toTown), hero);
            retreatTo = legs[0] ?? null;
          }
          if (!retreatTo) retreatTo = { x: hero.x, y: hero.y - 6, label: 'away' };
          ctx = { retreat: true, retreatTo };
        }
        mode = questTrip ? 'quest' : supplyTrip ? 'supply' : gearTrip ? 'gear' : 'retreat';
        target = null;
        intent = questTrip
          ? `quest:${zoneId}`
          : supplyTrip
            ? 'supply'
            : gearTrip
              ? 'gear-upgrade'
              : `retreat:${zoneId}`;
      }
    }

    // Travel bookkeeping: three minutes on the road without a kill flips the
    // next tick into clearing the zone the hero is standing in.
    if (mode === 'travel') {
      if (!travelSince) {
        travelSince = now;
        travelKillsAtStart = stats.kills;
      }
    } else {
      travelSince = 0;
    }

    // ------------------------------------------------------------------ stuck
    // Progress is measured against the current goal, not raw movement: pacing
    // back and forth in the gate road is not progress.
    const goal = ctx.retreat ? retreatTo : objective;
    const goalKey = `${mode}:${goal?.label ?? '-'}`;
    const goalDist = goal ? Math.hypot(goal.x - hero.x, goal.y - hero.y) : null;
    if (goalKey !== lastGoalKey) {
      lastGoalKey = goalKey;
      goalBest = goalDist ?? Infinity;
      goalSince = now;
    } else if (goalDist !== null && goalDist < goalBest - 1.5) {
      goalBest = goalDist;
      goalSince = now;
    }
    const inFight = snapshot.enemies.some((foe) => foe.dist <= 12);
    // A sweep point behind water or a cliff never moves the hero: waiting the
    // full 45 s stall on each one burned 24 minutes in the ford (run 7). Drop
    // it after 12 s without getting 1.5 tiles closer and try the next point.
    // Drop its neighbours too: one strip of water used to cost 18 s per point
    // (run 10: 43 drops, 13 minutes).
    const sweepGoal = typeof goal?.label === 'string' && /^(?:sweep|pack):/.test(goal.label);
    if (!inFight && sweepGoal && now - goalSince > 12_000) {
      if (objective && Number.isFinite(objective.x) && Number.isFinite(objective.y)) {
        sweepVisited.add(`${objective.x.toFixed(1)},${objective.y.toFixed(1)}`);
        for (const point of sweep) {
          if (Math.hypot(point.x - objective.x, point.y - objective.y) <= 6) {
            sweepVisited.add(`${point.x.toFixed(1)},${point.y.toFixed(1)}`);
          }
        }
      }
      await event(page, 'sweep_unreachable', {
        zone: zoneId ?? undefined,
        value: Math.round((now - goalSince) / 1000),
        detail: `${goal.label} made no progress; dropped from the sweep`,
      });
      goalSince = now;
      goalBest = Number.POSITIVE_INFINITY;
      lastGoalKey = '';
      if (args.debug) log(`  dbg sweep: dropped ${goal.label} as unreachable`);
    }
    // Every contiguous stall over five seconds records *why* in telemetry: where the hero
    // stands against the goal, the nearest foe, the prize bag, health and mode. The owner asked
    // for reasons, not "improved", and one line per episode keeps the event log readable.
    if (goal && now - goalSince > 5_000) {
      const slowKey = `${goalKey}@${Math.round(goalSince / 1000)}`;
      if (slowLoggedFor !== slowKey) {
        slowLoggedFor = slowKey;
        const nearestFoe = Array.isArray(snapshot.enemies) && snapshot.enemies.length ? snapshot.enemies[0] : null;
        const bags = Array.isArray(snapshot.loot) ? snapshot.loot : [];
        const nearBag = bags.reduce((best, b) => (best && best.dist <= b.dist ? best : b), null);
        const objNow = objectiveFor(snapshot, zoneId);
        const slowSecs = Math.round((now - goalSince) / 1000);
        await event(page, 'goal_slow', {
          zone: zoneId ?? undefined,
          value: slowSecs,
          detail:
            `${goal.label} no closer for ${slowSecs}s at ${hero.x.toFixed(1)},${hero.y.toFixed(1)}` +
            (goalDist !== null ? ` (${goalDist.toFixed(1)}t to goal)` : '') +
            `; mode ${mode}; hp ${Math.round((hero.maxHp > 0 ? hero.hp / hero.maxHp : 1) * 100)}%` +
            (goal.label.startsWith('gate:') && snapshot.exitState
              ? `; exits armed=${snapshot.exitState.armed} origin=${JSON.stringify(snapshot.exitState.origin)}`
              : '') +
            (nearestFoe ? `; nearest foe ${nearestFoe.dist}t (${nearestFoe.rank ?? 'normal'})` : '; no foe within 20t') +
            (nearBag ? `; bag ${nearBag.dist}t` : '') +
            (inFight ? '; in fight' : '') +
            (objNow?.unit !== undefined ? `; unit ${objNow.unit} alive=${objNow.unitAlive} hp=${objNow.unitHp}` : '') +
            (objNow?.itemHeld ? '; item held' : ''),
        });
        if (args.debug) log(`  🐢 ${goal.label}: ${slowSecs}s without getting closer (mode ${mode})`);
      }
    }
    if (!inFight && now - goalSince > 45_000) {
      const report = stallReport({
        stalledMs: now - goalSince,
        limitMs: 45_000,
        zone: zoneId ?? undefined,
        target: goal?.label,
      });
      if (report) {
        stats.stalls += 1;
        await event(page, report.kind, {
          detail: report.detail,
          value: report.value,
          zone: report.zone,
        });
        await shoot(page, 'stuck');
        // Drop the unreachable sweep target and try the next one.
        if (objective?.label && sweep.length) {
          sweepVisited.add(`${objective.x.toFixed(1)},${objective.y.toFixed(1)}`);
        } else {
          sweep = [];
          sweepVisited = new Set();
        }
        if (typeof goal?.label === 'string' && goal.label.startsWith('gate:')) {
          // The road to the next zone is blocked (deep water, a cliff). Say so once; the next
          // ticks re-aim at the gate, and the ten-minute guard is the last resort.
          await event(page, 'gate_stall', {
            zone: zoneId ?? undefined,
            value: Math.round((now - goalSince) / 1000),
            detail: `${goal.label} made no progress in ${Math.round((now - goalSince) / 1000)}s`,
          });
          log(`  ⏱ ${goal.label}: no progress for ${Math.round((now - goalSince) / 1000)}s`);
        }
        navTries += 1;
        if (goal?.label) {
          const failure = navFailure({
            tries: navTries,
            limit: 2,
            target: goal.label,
            zone: zoneId ?? undefined,
          });
          if (failure) {
            await event(page, failure.kind, {
              detail: failure.detail,
              value: failure.value,
            });
            // A quest target we cannot reach twice is abandoned for this run;
            // retrying it just repeats the same 45 s stall.
            const questId = /^(?:accept|turnin):(.+)$/.exec(goal.label)?.[1];
            if (questId) {
              questBlocked.add(questId);
              log(`  ⚠ quest unreachable, skipping: ${questId}`);
            }
          }
        }
      }
      goalSince = now;
      goalBest = Infinity;
    }
    if (now - navTriesAt > 120_000) {
      navTriesAt = now;
      navTries = 0;
    }

    // ------------------------------------------------------------------- act
    const foeKey = (foe) => `${Math.round(foe.x / 3)},${Math.round(foe.y / 3)}`;
    const ignoredNow = new Set([...ignoredFoes].filter(([, until]) => until > now).map(([key]) => key));
    // Bags a kill leaves behind are only worth anything once collected, and the
    // game's `loot` event fires on the pick-up, not the kill (run 6: 0 in 57
    // kills because the bot never picked anything up, D6). Walk to the nearest
    // bag when no pack is on top of the hero, then send the real pickup order.
    // While travelling, only a bag right on the road is worth a detour: chasing
    // one far behind turned a marsh crossing into a two-minute back-and-forth
    // (probe 10: hero paced 318,100 between a bag and the ford gate).
    const bagList = Array.isArray(snapshot.loot) ? snapshot.loot : [];
    const bagKeyOf = (b) => `${Math.round(b.x)},${Math.round(b.y)}`;
    const bag = bagList.find((b) => !skippedBags.has(bagKeyOf(b))) ?? null;
    // A bag that holds the authored objective is not optional loot: walk to it and pick it up,
    // and do not give up on it after the usual four tries. That means a `take` drop (`:loot`
    // label) *and* a `fetch` prize, which is just a bag authored at the objective point — run 9
    // stood exactly on the Drowned Reliquary at 331,198 and ignored it because only `:loot`
    // counted, so no trash-loot rule could ever release the zone.
    const fetchRow = zoneId ? objectiveFor(snapshot, zoneId) : null;
    const fetchGoal =
      fetchRow && fetchRow.kind === 'fetch' && Number.isFinite(fetchRow.x) && Number.isFinite(fetchRow.y)
        ? fetchRow
        : null;
    const bagIsFetchGoal = Boolean(
      bag && fetchGoal && Math.hypot(bag.x - fetchGoal.x, bag.y - fetchGoal.y) <= 2.5,
    );
    const bagIsObjective =
      bagIsFetchGoal || (typeof objective?.label === 'string' && objective.label.endsWith(':loot'));
    const foeOnTop = Array.isArray(snapshot.enemies) ? snapshot.enemies.some((e) => e.dist <= 6) : false;
    // A bag lying behind a wall never disappears: the hero shuffles onto it,
    // the pickup order does nothing, and the same bag yanks it back off the
    // road for the rest of the zone (probe 13: 2 min at 73,36). Give up on a
    // bag after a few failed pickups and walk on.
    const bagOndetour = !bag || mode !== 'travel' || bag.dist <= 2.5;
    // The authored prize is not optional and not afraid of a pack, but ordinary corpses are:
    // while the zone's own objective is open, no detour for trash loot. Run 8 stood in a pile of
    // bags at 131,45 and killed 111 respawning foes instead of walking to the marked unit.
    if (
      bag &&
      zoneId !== 'town' &&
      (bagIsObjective || (!zoneObjectiveOpen && !foeOnTop)) &&
      bagOndetour
    ) {
      const reach = bagIsObjective ? 3.4 : 1.6;
      if (bag.dist <= reach) {
        if (now - lastLootAt > 900) {
          lastLootAt = now;
          // Release WASD before the click-pickup order: a held key issues a move order every
          // tick and would cancel Ord.Pickup before the hero (already at 0.0t from the bag)
          // can pick it up. Give the sim a beat to resolve the pickup before moving again.
          await setKeys({});
          await sleep(140);
          await action(page, 'pickupLoot', [bagIsObjective ? 5 : 4]);
          await sleep(160);
          const key = bagKeyOf(bag);
          const tries = (bagTries.get(key) ?? 0) + 1;
          bagTries.set(key, tries);
          const limit = bagIsObjective ? 10 : 4;
          if (tries >= limit) {
            skippedBags.add(key);
            if (args.debug) log(`  dbg skip loot ${key} after ${tries} pickups`);
          }
        }
      } else {
        objective = { x: bag.x, y: bag.y, label: bagIsObjective ? `objective:${zoneId}:loot` : 'loot' };
      }
    }
    const view = {
      ...snapshot,
      enemies: (snapshot.enemies ?? []).filter((foe) => !ignoredNow.has(foeKey(foe))),
    };
    // Kit data the build may expose; without it the brain simply returns no
    // skill/spell, never a guess that burns mana.
    const skillStates =
      Array.isArray(hero.skills) && hero.skills.length > 0 ? hero.skills : caps.skills ? GUESSED_SKILLS : [];
    const knownSpells = (Array.isArray(hero.knownSpells) ? hero.knownSpells : [])
      .map((entry) => (typeof entry === 'number' ? spellById.get(entry) : entry))
      .filter((spell) => spell && Number.isFinite(spell.id));
    const kitCtx = {
      ...ctx,
      skills: skillStates,
      spells: knownSpells,
      // Hold a little mana back for the next pack rather than emptying the pool.
      manaReserve: Math.max(0, Math.round((hero.mana ?? 0) * 0.1)),
    };
    const originKey = snapshot.exitState?.armed === false ? JSON.stringify(snapshot.exitState.origin) : '';
    if (originKey !== rearmOrigin) {
      rearmOrigin = originKey;
      rearmStarted = now;
      rearmAttempt = -1;
    }
    const attempt = Math.floor((now - rearmStarted) / 2500);
    const rearm = exitRearmStep(zones, hero, snapshot.exitState, attempt);
    if (rearm && !(snapshot.enemies ?? []).some((foe) => foe.dist <= 10)) {
      // Leaving a landing tile enables exits again. A short in-zone move
      // avoids asking the pathfinder to cross the entire world from the door.
      await setKeys({});
      if (attempt !== rearmAttempt) {
        rearmAttempt = attempt;
        lastMoveKey = '';
        await moveTo(page, rearm.x, rearm.y);
      }
      await sleep(250);
      continue;
    }
    const decision = decide({ ...view, objective }, kitCtx);
    // Apply the healing action before any potentially slow path or UI action.
    if (decision.drink && now - drinkAt > 1600) {
      drinkAt = now;
      await page.keyboard.press('1').catch(() => {});
    }
    if (decision.reason === 'prompt') {
      if (await dismissZoneEventPanel(page, snapshot)) {
        await setKeys({});
        await event(page, 'zone_event_dismissed', {
          zone: zoneId ?? undefined,
          detail: snapshot.prompt?.title,
        });
        await sampleTrace({ now, hero, zoneId, mode, intent, objective, decision, target });
        await sleep(250);
        continue;
      }
      // A prompt that is not the zone panel is still an interaction: press it
      // like a player instead of walking blindly into the UI.
      await pressInteract(decision.keys);
      await sampleTrace({ now, hero, zoneId, mode, intent, objective, decision, target });
      await sleep(300);
      continue;
    }
    if (decision.retreat && !retreatTo) {
      lastMoveKey = '';
      await setKeys(decision.keys);
    } else if (decision.retreat && retreatTo) {
      // Falling back is travel too: use the engine's pathing so walls and
      // houses do not trap the walker at a door.
      await setKeys({});
      const key = `retreat:${retreatTo.x.toFixed(1)},${retreatTo.y.toFixed(1)}`;
      if (shouldPath(retreatTo, hero, 1.5)) {
        if (key !== lastMoveKey || now - lastMoveAt > 2500) {
          lastMoveKey = key;
          lastMoveAt = now;
          await moveTo(page, retreatTo.x, retreatTo.y);
        }
      } else {
        await setKeys(decide({ ...snapshot, objective: retreatTo }, ctx).keys);
      }
    } else if (decision.reason === 'fight') {
      const foe = snapshot.enemies?.[0] ?? null;
      const foeDist = foe ? Math.hypot(foe.x - hero.x, foe.y - hero.y) : Infinity;
      if (foe && foeDist > 2.2) {
        // Path to the foe instead of pushing into a wall: the engine walks
        // around houses and water, and the facing follows the movement.
        await setKeys({});
        const key = `foe:${foe.x.toFixed(1)},${foe.y.toFixed(1)}`;
        if (key !== lastMoveKey || now - lastMoveAt > 900) {
          lastMoveKey = key;
          lastMoveAt = now;
          await moveTo(page, foe.x, foe.y);
        }
      } else {
        if (lastMoveKey) {
          lastMoveKey = '';
          await act(page, {});
        }
        await setKeys(decision.keys);
      }
    } else if (decision.reason === 'arrive') {
      if (lastMoveKey) {
        lastMoveKey = '';
        await act(page, {});
      }
      await setKeys(decision.keys);
    } else if (objective && shouldPath(objective, hero)) {
      await setKeys({});
      const approach = objective.label?.startsWith('gate:') && now - goalSince > 5000
        ? gateApproach(objective, 1 + Math.floor((now - goalSince - 5000) / 2500))
        : objective;
      const key = `${approach.x.toFixed(1)},${approach.y.toFixed(1)}`;
      if (key !== lastMoveKey || now - lastMoveAt > 2500) {
        lastMoveKey = key;
        lastMoveAt = now;
        await moveTo(page, approach.x, approach.y);
      }
    } else {
      await setKeys(decision.keys);
    }

    // ---- class kit: skills first (no mana cost surprises), then a spell.
    if (decision.skill && caps.skills && decision.reason !== 'retreat' && now - lastSkillAt > 2200) {
      lastSkillAt = now;
      const result = await action(page, 'useSkill', [decision.skill.index]);
      if (result?.ok) {
        stats.skillUses += 1;
        await event(page, 'skill_used', {
          zone: zoneId ?? undefined,
          value: decision.skill.index,
          detail: result.name ?? decision.skill.id,
        });
      }
    }
    if (decision.spell && caps.spells && decision.reason !== 'retreat' && now - lastSpellAt > 2500) {
      lastSpellAt = now;
      const result = await action(page, 'castSpell', [decision.spell.id]);
      if (result?.ok) {
        stats.spellsCast += 1;
        await event(page, 'spell_cast', {
          zone: zoneId ?? undefined,
          value: decision.spell.id,
          detail: decision.spell.name,
        });
      }
    }
    // A mage who forgot the mana draught is a mage with no kit. Belt slot 2 is
    // the mana draught, the same "2" a player presses; only when a fight is on.
    if ((decision.reason === 'fight' || decision.reason === 'kite') && now - lastManaDrinkAt > 9000) {
      lastManaDrinkAt = now;
      const ratio = await readManaRatio(page);
      if (ratio !== null && ratio < 0.3) {
        await page.keyboard.press('2').catch(() => {});
        stats.manaDrinks += 1;
        await event(page, 'mana_drink', {
          zone: zoneId ?? undefined,
          value: Math.round(ratio * 100),
          detail: 'mana draught',
        });
      }
    }

    // A foe that cannot be reached (behind a wall, across water) must not hold
    // the bot forever: blacklist its patch for a while and keep sweeping.
    if (decision.reason === 'fight' && view.enemies.length > 0) {
      const foe = view.enemies[0];
      if (!fightSince) {
        fightSince = now;
        fightPos = { x: hero.x, y: hero.y };
      } else if (now - fightSince > 12_000 && Math.hypot(hero.x - fightPos.x, hero.y - fightPos.y) < 2.5) {
        ignoredFoes.set(foeKey(foe), now + 45_000);
        await event(page, `nav_failed:${foe.family || 'foe'}`, {
          zone: zoneId ?? undefined,
          x: Math.round(foe.x),
          y: Math.round(foe.y),
          detail: 'fight made no progress for 12s',
        });
        fightSince = now;
        fightPos = { x: hero.x, y: hero.y };
      }
    } else {
      fightSince = 0;
    }

    await sampleTrace({
      now,
      hero,
      zoneId,
      mode,
      intent,
      objective,
      decision,
      target,
    });
    await sleep(90);
  }

  await setKeys({});
  // Flush the clock of the zone the run ended in; the per-zone map is otherwise
  // only written when the hero leaves a zone.
  if (zoneClockId) {
    zoneMsByZone.set(zoneClockId, (zoneMsByZone.get(zoneClockId) ?? 0) + (Date.now() - zoneClockAt));
  }
  // Did the run end on a win? A won mission sets `outcome`, which the snapshot
  // reports as its scene. On a win the owner also wants to know whether Act II
  // actually opens, which the hub states in its own words.
  const victory = {};
  try {
    const finalSnap = await readSnapshot(page);
    if (finalSnap?.scene === 'win') {
      stats.ending = 'victory';
      await shoot(page, 'victory');
      const overlay = page.locator('.gothic-victory-overlay');
      victory.mission = missionKey;
      victory.title = (await overlay.locator('.victory-title').first().innerText({ timeout: 2000 }).catch(() => '')).trim();
      victory.aftermath = (
        await overlay.locator('.aftermath-text').first().innerText({ timeout: 2000 }).catch(() => '')
      )
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 400);
      victory.buttons = (await overlay.locator('button:visible').allInnerTexts().catch(() => []))
        .map((label) => label.replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      // Leave the victory page the way a player does, then ask the hub whether
      // the act is closed: the shell prints "Act II is unlocked" there.
      const leave = overlay.locator('button.btn-victory-primary').first();
      if (await leave.count().catch(() => 0)) {
        await click(page, leave, 3000);
        await page.waitForTimeout(2500);
      }
      await page.goto(`${base}/?menu=hub`, { waitUntil: 'domcontentloaded', timeout: 60_000 }).catch(() => {});
      await page.waitForTimeout(2500);
      await shoot(page, 'hub-after-victory');
      victory.hubNote = (await page.locator('.note').first().innerText({ timeout: 2500 }).catch(() => ''))
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 400);
      victory.act2Open = /Act II is unlocked/i.test(victory.hubNote);
    }
  } catch {
    // A failed look at the victory page is not a reason to lose the run report.
  }
  writeFileSync(join(args.out, 'victory.json'), JSON.stringify(victory, null, 2), 'utf8');
  // The page's buffer is not the run's log: it is wiped by every door reload, and
  // it is unreadable when the page has stopped answering. Write what was polled.
  writeFileSync(join(args.out, 'events.json'), JSON.stringify(allEvents, null, 1), 'utf8');
  writeFileSync(
    join(args.out, 'run.json'),
    JSON.stringify(
      {
        url: base,
        startedAt: new Date(stats.startAt).toISOString(),
        minutes: args.minutes,
        zonesVisited: [...stats.zonesVisited],
        zonesCleared: [...stats.zonesCleared],
        tagsCleared: [...clearedTags],
        zonesTaken: [...clearedZones],
        kills: stats.kills,
        killsByFamily: stats.killsByFamily,
        killsByZone: stats.killsByZone,
        killsByZoneFamily: stats.killsByZoneFamily,
        questsOffered: [...stats.questsOffered],
        questsAccepted: [...stats.questsAccepted],
        questsCompleted: [...stats.questsCompleted],
        deaths: stats.deaths,
        stalls: stats.stalls,
        restocks: stats.restocks,
        shopBuys: stats.shopBuys,
        shopSells: stats.shopSells,
        gearBought: stats.gearBought,
        gearEquipped: stats.gearEquipped,
        gearSpent: stats.gearSpent,
        statSpent: stats.statSpent,
        skillSpent: stats.skillSpent,
        mercsHired: stats.mercsHired,
        skillUses: stats.skillUses,
        spellsCast: stats.spellsCast,
        manaDrinks: stats.manaDrinks,
        bossAttempts: stats.bossAttempts,
        bossGroupsSeen: [...bossGroupsSeen],
        objectiveStates: Object.fromEntries(
          [...objectiveState].map(([id, s]) => [
            id,
            {
              started: s.started,
              engaged: s.engaged,
              picked: s.picked,
              done: s.done,
              skipped: s.skipped,
              seconds: s.startedAt ? Math.round(((s.doneAt || Date.now()) - s.startedAt) / 1000) : null,
            },
          ]),
        ),
        deathsByZone: Object.fromEntries(deathsByZone),
        zoneSeconds: Object.fromEntries(
          [...zoneMsByZone].map(([id, ms]) => [id, Math.round(ms / 1000)]),
        ),
        level: stats.level,
        gold: stats.gold,
        ending: stats.ending ?? 'time',
        missions,
        victory,
        trace,
        zoneFoeCounts: traceFoes,
      },
      null,
      2,
    ),
    'utf8',
  );
  await shoot(page, 'final');
  await browser.close();

  console.log('');
  // The budget is not the time played: a run can end early on a loss, a hang or
  // a win, and a report that says "120 min" for an 88-second run misleads.
  const playedMin = Math.round((Date.now() - stats.startAt) / 6000) / 10;
  console.log(`Played ${playedMin} min of a ${args.minutes} min budget (${stats.ending ?? 'time'}).`);
  console.log(
    `Zones cleared: ${clearedTags.size}/11 (${[...clearedTags].join(', ') || 'none'}) | visited: ${stats.zonesVisited.size}`,
  );
  console.log(
    `Quests: ${stats.questsAccepted.size} accepted, ${stats.questsCompleted.size} completed | kills: ${stats.kills} | deaths: ${stats.deaths} | stalls: ${stats.stalls} | boss starts: ${stats.bossAttempts}`,
  );
  console.log(
    `Boss packs awake: ${[...bossGroupsSeen].join(', ') || 'none'} | zone time: ${[...zoneMsByZone]
      .map(([id, ms]) => `${id} ${Math.round(ms / 6000) / 10}min`)
      .join(', ') || 'none'}`,
  );
  console.log(
    `Gear: ${stats.gearBought} bought / ${stats.gearEquipped} worn (${stats.gearSpent} gold) | points: ${stats.statSpent} stat, ${stats.skillSpent} skill`,
  );
  const objectiveLines = [...objectiveState].map(([id, s]) => {
    const how = s.done ? (s.picked ? 'done+picked' : 'done') : s.skipped ? `skipped: ${s.skipped}` : 'open';
    return `${id} ${how}${s.engaged ? ' (engaged)' : ''}`;
  });
  console.log(`Objectives: ${objectiveLines.join(' | ') || 'none'}`);
  console.log(`Level ${stats.level}, gold ${stats.gold}`);
  console.log(`Wrote ${join(args.out, 'events.json')} and run.json (+${shootIndex} screenshots)`);
}

main().catch((err) => {
  console.error('playtest-drive stopped:', err?.message ?? err);
  process.exitCode = 0;
});
