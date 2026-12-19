/**
 * Pure decision helpers for the scripted Act I playtest player.
 *
 * Everything here is data in / data out: no DOM, no timers, no hidden state.
 * `tools/playtest-drive.mjs` keeps the bookkeeping (which zone was cleared, the
 * stall clock, what the quest log says) and asks these functions what to do.
 *
 * Kept deliberately small so the unit tests can pin every branch:
 *  - zone resolution and routing (doors graph),
 *  - waypoint legs plus a fallback walk when the graph has no route,
 *  - quest accept / turn-in scheduling against the quest log,
 *  - low-health retreat,
 *  - stall reporting.
 */

export const KEYS = ['up', 'down', 'left', 'right', 'attack', 'interact'];

export function emptyKeys() {
  return {
    up: false,
    down: false,
    left: false,
    right: false,
    attack: false,
    interact: false,
  };
}

export const ATTACK_RANGE = 2.4;
const ENGAGE_RANGE = 10;
const ARRIVE_RANGE = 1.6;
const LOW_HP = 0.5;
const CRITICAL_HP = 0.16;
/** Foes this close are counted as one crowd when deciding whether to back out. */
const CROWD_RANGE = 3.5;
/**
 * How many tiles away a foe still stops a hero who is walking to a distant
 * goal. The wilderness respawns every minute, so a wider radius means the hero
 * brawls on the road and never arrives; anything further than this is walked
 * past and only fought if it actually lands a hit.
 */
const ROAD_ENGAGE_RANGE = 2.5;
/**
 * Nothing left to walk to, but a foe is visible: close the gap. Without this a
 * foe that sits just outside `ENGAGE_RANGE` strands the walker in "idle" - it
 * is too close to sweep past and too far to swing at, so it stands there.
 */
const IDLE_HUNT_RANGE = 16;
/** A spell this close is not worth mana: the swing lands first. */
const SPELL_MIN_RANGE = 2.2;
/** Heal spells are only worth the mana below this health fraction. */
const HEAL_AT = 0.55;

/** Buy a reserve of healing draughts while keeping gold for other supplies. */
export function healingStockPlan(count, gold, price) {
  if (![count, gold, price].every(Number.isFinite) || price <= 0) return 0;
  return Math.max(0, Math.min(12 - Math.max(0, Math.floor(count)), Math.floor((gold - 50) / price)));
}

/** Keep the class's primary attribute while investing in health. */
export function survivalStatOrder(cls, count) {
  const primary = cls === 2 ? 1 : cls === 1 || cls === 3 ? 2 : 0;
  return Array.from({ length: Math.max(0, Math.floor(count)) }, (_, i) =>
    primary === 0 || i % 3 === 0 ? 0 : primary);
}
/** Keep this much gold back when hiring, so a draught run is still possible. */
export const MERC_RESERVE_GOLD = 60;

/** Zones as an array of `{id,x,y,w,h,doors:[{to,x,y}]}` -> id -> zone. */
export function zoneIndex(zones) {
  const index = new Map();
  for (const zone of zones ?? []) {
    if (zone && typeof zone.id === 'string') index.set(zone.id, zone);
  }
  return index;
}

function inside(zone, point) {
  return point.x >= zone.x && point.x < zone.x + zone.w && point.y >= zone.y && point.y < zone.y + zone.h;
}

function distanceToZone(zone, point) {
  const dx = Math.max(zone.x - point.x, 0, point.x - (zone.x + zone.w));
  const dy = Math.max(zone.y - point.y, 0, point.y - (zone.y + zone.h));
  return Math.hypot(dx, dy);
}

/**
 * The zone the hero is standing in. The game's own snapshot is authoritative
 * when it has one; otherwise fall back to geometry so a stale/absent zone id
 * never strands the walker.
 *
 * Act I zones sit side by side with narrow unclaimed gaps between them (the
 * town gate road), so pure "nearest zone" flips back and forth in the corridor.
 * `previousId` keeps the zone the hero came from until they are clearly inside
 * the next one, which stops the town/road/wilderness decision from oscillating.
 */
export function resolveZone(zones, point, reportedId = null, previousId = null, tolerance = 16, arrival = null) {
  if (!point) return null;
  const index = zones instanceof Map ? zones : zoneIndex(zones);
  if (reportedId && index.has(reportedId)) {
    const reported = index.get(reportedId);
    // Trust the game unless it plainly disagrees with the hero's position.
    if (inside(reported, point)) return reported.id;
  }
  for (const zone of index.values()) {
    if (inside(zone, point)) return zone.id;
  }
  // A road can land the hero in a gap outside the destination's rectangle.
  // Keep the arrival zone while the hero is still near that landing point.
  if (arrival && Math.hypot(point.x - arrival.x, point.y - arrival.y) <= tolerance) {
    for (const zone of index.values()) {
      if (inside(zone, arrival)) return zone.id;
    }
  }
  if (previousId && index.has(previousId)) {
    const previous = index.get(previousId);
    if (distanceToZone(previous, point) <= tolerance) return previous.id;
  }
  let best = null;
  let bestD = Number.POSITIVE_INFINITY;
  for (const zone of index.values()) {
    const d = distanceToZone(zone, point);
    if (d < bestD) {
      bestD = d;
      best = zone;
    }
  }
  return best?.id ?? null;
}

/** Try nearby tiles inside the exit trigger when the center is obstructed. */
export function gateApproach(goal, attempt = 0) {
  const offsets = [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1], [-1, -1], [1, -1], [1, 1], [-1, 1]];
  const [dx, dy] = offsets[((attempt % offsets.length) + offsets.length) % offsets.length];
  return { x: Math.floor(goal.x) + 0.5 + dx, y: Math.floor(goal.y) + 0.5 + dy };
}

/** Walk into the landing zone so the game can arm its road exits. */
export function exitRearmStep(zones, hero, state, attempt = 0) {
  if (!hero || !state || state.armed || !state.origin) return null;
  const origin = state.origin;
  if (Math.hypot(hero.x - origin.x, hero.y - origin.y) > 3) return null;
  const zone = zoneAt(zones, origin);
  if (!zone) return null;
  const cx = zone.x + zone.w / 2;
  const cy = zone.y + zone.h / 2;
  const dx = cx - origin.x;
  const dy = cy - origin.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= 3) return null;
  const step = Math.min(6, distance);
  const candidates = [
    { x: origin.x + (dx / distance) * step, y: origin.y + (dy / distance) * step },
    ...Array.from({ length: 8 }, (_, i) => ({
      x: origin.x + Math.cos(i * Math.PI / 4) * 6,
      y: origin.y + Math.sin(i * Math.PI / 4) * 6,
    })),
  ].filter((p) => inside(zone, p));
  return candidates.length ? candidates[attempt % candidates.length] : null;
}

/** Direct movement for the short landing step when a long path cannot start. */
export function exitRearmKeys(hero, step) {
  const keys = emptyKeys();
  if (hero && step) moveToward(keys, hero, step.x, step.y, 0.5);
  return keys;
}

/** Shortest zone path over `doors`; null when the target is unreachable. */
export function zoneRoute(zones, fromId, toId) {
  const index = zones instanceof Map ? zones : zoneIndex(zones);
  if (!fromId || !toId || !index.has(fromId) || !index.has(toId)) return null;
  if (fromId === toId) return [fromId];
  const prev = new Map([[fromId, null]]);
  const queue = [fromId];
  while (queue.length > 0) {
    const id = queue.shift();
    for (const door of index.get(id)?.doors ?? []) {
      if (prev.has(door.to) || !index.has(door.to)) continue;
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

function centreOf(zone) {
  return {
    x: zone.x + zone.w / 2,
    y: zone.y + zone.h / 2,
    label: `centre:${zone.id}`,
  };
}

/** Campaign tag of a zone id: `m01-outskirts` -> `m01`. */
export function zoneTag(zoneId) {
  return /^(m\d{2})/.exec(String(zoneId ?? ''))?.[1] ?? null;
}

/**
 * Authored garrison per zone: hostile units that belong to the zone's own
 * group and stand inside its rectangle.
 *
 * This mirrors the game's `zoneGarrison` (`src/world-zones.ts`): foreign packs
 * that share a rectangle (the tutorial wolves in the outskirts, the boss packs
 * 6201-6204) are not part of the zone's garrison. Counting them made a zone
 * look impossible to clear — `m01-ford` read as 19 units (15 garrison + 4
 * dormant bosses), so the 80 % rule demanded 16 kills from 15 authored units.
 *
 * @param {Array<{x:number,y:number,team?:number,group?:number}>} units
 * @param {Array<object>|Map<string,object>} zones
 * @returns {Map<string, number>}
 */
export function authoredGarrisonByZone(units, zones) {
  const index = zones instanceof Map ? zones : zoneIndex(zones);
  const counts = new Map();
  for (const unit of units ?? []) {
    if (!unit || (unit.team ?? 1) === 0) continue;
    for (const zone of index.values()) {
      if (!zone.group) continue;
      if (zone.group !== unit.group) continue;
      if (unit.x < zone.x || unit.x >= zone.x + zone.w) continue;
      if (unit.y < zone.y || unit.y >= zone.y + zone.h) continue;
      counts.set(zone.id, (counts.get(zone.id) ?? 0) + 1);
      break;
    }
  }
  return counts;
}

/**
 * Zone that strictly contains the point, or null in the gaps between zones.
 * Unlike `resolveZone` this never snaps to a neighbour: a kill event carries
 * exact coordinates and must be attributed to the ground it happened on.
 */
export function zoneAt(zones, point) {
  if (!point) return null;
  const index = zones instanceof Map ? zones : zoneIndex(zones);
  for (const zone of index.values()) if (inside(zone, point)) return zone;
  return null;
}

function lookup(collection, key) {
  if (!collection) return undefined;
  if (collection instanceof Map) return collection.get(key);
  return collection[key];
}

/**
 * Which zone the walker should work on next.
 *
 * The old driver picked one zone per campaign tag (`m01` -> the first zone in
 * the map) and walked at it forever, so the act's six m01 zones were "cleared"
 * by taking the outskirts and every later target sat at the far end of the
 * ring. This picks a concrete zone instead, in this order:
 *
 *  1. an active quest's kill family, if this zone still fields it or a zone
 *     within `maxQuestHops` does (a quest asking for 12 briar-hounds when the
 *     outskirts only hold 9 moves to the willows next door, not across the act);
 *  2. the nearest zone not yet taken;
 *  3. the current zone, to farm respawns once everything is taken.
 *
 * Every result carries a `why` string, so the trace can say *why* this leg was
 * chosen instead of logging twenty identical gate labels.
 *
 * @param {{
 *   zones: Array<object> | Map<string, object>,
 *   fromId: string | null,
 *   cleared: Iterable<string>,
 *   garrisonByZone: Map<string, number> | Record<string, number>,
 *   slainByZone: Record<string, number>,
 *   familyByZone: Map<string, Map<string, number>> | Record<string, Record<string, number>>,
 *   slainByFamily: Record<string, Record<string, number>>,
 *   needs?: Array<{family: string, remaining: number, questId?: string}>,
 *   maxQuestHops?: number,
 * }} input
 * @returns {{zoneId: string, route: string[] | null, kind: string, why: string} | null}
 */
export function nextZoneTarget(input) {
  const index = input?.zones instanceof Map ? input.zones : zoneIndex(input?.zones);
  if (index.size === 0) return null;
  const fromId = input?.fromId && index.has(input.fromId) ? input.fromId : null;
  const cleared = new Set(input?.cleared ?? []);
  const garrison = (id) => Number(lookup(input?.garrisonByZone, id) ?? 0);
  const supply = (id, family) => {
    const total = Number(lookup(lookup(input?.familyByZone, id), family) ?? 0);
    const dead = Number(lookup(lookup(input?.slainByFamily, id), family) ?? 0);
    return Math.max(0, total - dead);
  };
  const routeOf = (id) => {
    if (!fromId) return null;
    if (id === fromId) return [fromId];
    return zoneRoute(index, fromId, id);
  };
  const hops = (id) => {
    const route = routeOf(id);
    return route ? route.length - 1 : Number.POSITIVE_INFINITY;
  };
  const centre = (id) => {
    const zone = index.get(id);
    return { x: zone.x + zone.w / 2, y: zone.y + zone.h / 2 };
  };
  const origin = fromId ? centre(fromId) : null;
  const nearest = (ids) => {
    let best = null;
    let bestHops = Number.POSITIVE_INFINITY;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const id of ids) {
      const h = hops(id);
      if (!Number.isFinite(h)) continue;
      const c = centre(id);
      const d = origin ? Math.hypot(c.x - origin.x, c.y - origin.y) : 0;
      if (h < bestHops || (h === bestHops && d < bestDistance)) {
        best = id;
        bestHops = h;
        bestDistance = d;
      }
    }
    return best;
  };
  const result = (zoneId, kind, why) => ({
    zoneId,
    route: routeOf(zoneId),
    kind,
    why,
  });

  // 1. Quest work. A need the current zone can still supply keeps the walker
  //    here; a need only a nearby zone can supply sends it exactly one hop,
  //    not back across the whole act. A family with no supply anywhere left is
  //    dropped instead of being chased in a circle.
  const needs = (Array.isArray(input?.needs) ? input.needs : [])
    .filter(
      (need) =>
        need &&
        typeof need.family === 'string' &&
        Number.isFinite(Number(need.remaining)) &&
        Number(need.remaining) > 0,
    )
    .sort((a, b) => Number(b.remaining) - Number(a.remaining));
  const maxHops = Number.isFinite(input?.maxQuestHops) ? Number(input.maxQuestHops) : 3;
  const ids = [...index.keys()];
  for (const need of needs) {
    const total = ids.reduce((sum, id) => sum + supply(id, need.family), 0);
    if (total <= 0) continue;
    if (fromId && supply(fromId, need.family) > 0) {
      return result(fromId, 'quest', `quest:${need.family}@${fromId}`);
    }
    const options = ids.filter((id) => id !== fromId && supply(id, need.family) > 0 && hops(id) <= maxHops);
    const best = nearest(options);
    if (best) return result(best, 'quest', `quest:${need.family}→${best}`);
  }

  // 2. Campaign work: the nearest zone still holding foes and not yet taken.
  const open = ids.filter((id) => !cleared.has(id) && garrison(id) > 0);
  if (fromId && open.includes(fromId)) {
    return result(fromId, 'campaign', `clear:${fromId}`);
  }
  const best = nearest(open);
  if (best) return result(best, 'campaign', `clear:${best}`);

  // 3. Nothing left to take: stay and farm respawns instead of walking away.
  if (fromId) return result(fromId, 'respawn', `hold:${fromId}`);
  return null;
}

/**
 * Travel that has burned its budget without a single kill is a loop, not a
 * march: the caller must fall back to clearing the zone it is standing in.
 */
export function travelStalled(input) {
  const ms = Number(input?.travelMs ?? 0);
  const limit = Number(input?.limitMs ?? 180_000);
  const kills = Number(input?.kills ?? 0);
  const before = Number(input?.killsAtStart ?? 0);
  if (!Number.isFinite(ms) || !Number.isFinite(limit) || ms < limit) return false;
  return kills <= before;
}

/**
 * Walk targets for a zone route. Each hop aims at the departure gate in the
 * current zone. The engine triggers a transition there and lands the hero at
 * the reciprocal gate, which may be hundreds of tiles away.
 * The last leg is the destination centre.
 */
export function routeLegs(zones, route) {
  const index = zones instanceof Map ? zones : zoneIndex(zones);
  if (!route || route.length === 0) return [];
  const only = index.get(route[0]);
  if (route.length === 1) return only ? [centreOf(only)] : [];
  const legs = [];
  for (let i = 0; i < route.length - 1; i++) {
    const from = index.get(route[i]);
    const to = index.get(route[i + 1]);
    if (!from || !to) return [];
    const door = (from.doors ?? []).find((d) => d.to === to.id);
    if (!door) continue; // the final centre leg covers a doorless hop
    legs.push({
      x: door.x + 0.5,
      y: door.y + 0.5,
      label: `gate:${from.id}→${to.id}`,
    });
  }
  const last = index.get(route[route.length - 1]);
  if (last) legs.push(centreOf(last));
  return legs;
}

/** Drop reached centres. Gates stay active until the reported zone changes. */
export function trimLegs(legs, hero, arrive = 1.8) {
  if (!hero || !Array.isArray(legs)) return [];
  let start = 0;
  while (start < legs.length && !legs[start].label?.startsWith('gate:') && Math.hypot(legs[start].x - hero.x, legs[start].y - hero.y) < arrive) {
    start += 1;
  }
  return legs.slice(start);
}

/** True when the plan should path with a move order instead of WASD keys.
 *  Walk mode is only for tiny corrections inside attack range. */
export function shouldPath(objective, hero, arrive = ARRIVE_RANGE) {
  if (!objective || !hero) return false;
  if (!Number.isFinite(objective.x) || !Number.isFinite(objective.y)) return false;
  return Math.hypot(objective.x - hero.x, objective.y - hero.y) > arrive;
}

/** Sweep grid for clearing a zone: points every `step` tiles, clipped inside.
 *  `offset` shifts the whole lattice (0..step) so a second pass lands between
 *  the first pass's points instead of on top of them. */
export function sweepPoints(zone, step = 20, offset = 0) {
  if (!zone) return [];
  const points = [];
  const shift = Math.max(0, Math.min(step - 1, Number(offset) || 0));
  const cols = Math.max(1, Math.ceil((zone.w - shift) / step));
  const rows = Math.max(1, Math.ceil((zone.h - shift) / step));
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const x = zone.x + Math.min(zone.w - 1, shift + (col + 0.5) * ((zone.w - shift) / cols));
      const y = zone.y + Math.min(zone.h - 1, shift + (row + 0.5) * ((zone.h - shift) / rows));
      points.push({
        x,
        y,
        label: `sweep:${zone.id}:${col},${row}${shift ? `+${shift}` : ''}`,
      });
    }
  }
  return points;
}

/**
 * Live pack centroids from a probe: every living unit that belongs to a
 * `group` (or `pack`) is folded into one point per group, so a sweeping bot
 * walks to where packs actually stand instead of hoping a coarse grid lands
 * near them. Hidden (dormant) units count: they are exactly the packs a grid
 * pass walks past.
 *
 * @param {Array<{x:number,y:number,hp?:number,group?:unknown,pack?:unknown}>} units
 * @returns {Array<{x:number,y:number,group:unknown,count:number}>}
 */
export function packCentroids(units) {
  if (!Array.isArray(units)) return [];
  const groups = new Map();
  for (const unit of units) {
    if (!unit || !Number.isFinite(unit?.x) || !Number.isFinite(unit?.y)) {
      continue;
    }
    if (typeof unit.hp === 'number' && unit.hp <= 0) continue;
    const key = unit.group ?? unit.pack;
    if (key === undefined || key === null) continue;
    const acc = groups.get(key) ?? { x: 0, y: 0, count: 0 };
    acc.x += unit.x;
    acc.y += unit.y;
    acc.count += 1;
    groups.set(key, acc);
  }
  const out = [];
  for (const [group, acc] of groups) {
    if (acc.count <= 0) continue;
    out.push({
      x: Math.round((acc.x / acc.count) * 10) / 10,
      y: Math.round((acc.y / acc.count) * 10) / 10,
      group,
      count: acc.count,
    });
  }
  return out;
}

/**
 * Clear order for a zone: the known monster packs first (that is where the
 * zone's own units stand), then a coarse grid for anything the packs missed.
 * Anchors are static map content, the same coordinates a player would learn,
 * and never replace actually finding and killing the foes. `livePacks` are
 * centroids measured from the running game (`packCentroids`), injected as
 * extra priority points so a pack the grid steps over is still walked to.
 *
 * @param {{id:string,x:number,y:number,w:number,h:number}} zone
 * @param {Array<{x:number,y:number}>} anchors
 * @param {number} step
 * @param {Array<{x:number,y:number,count?:number}>} livePacks
 * @param {number} offset lattice shift for a second pass
 */
export function zoneSweep(zone, anchors = [], step = 20, livePacks = [], offset = 0) {
  if (!zone) return [];
  const cleanup = 9; // a grid point this close to a pack adds nothing
  const packMerge = 4; // two descriptions of the same pack must not both stay
  const packs = [];
  const addPack = (x, y, extra) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const near = packs.some((p) => Math.hypot(p.x - x, p.y - y) < packMerge);
    if (near) return;
    packs.push({ x, y, label: `pack:${zone.id}`, priority: true, ...extra });
  };
  for (const anchor of anchors ?? []) {
    if (!Number.isFinite(anchor?.x) || !Number.isFinite(anchor?.y)) continue;
    const near = packs.some((p) => Math.hypot(p.x - anchor.x, p.y - anchor.y) < cleanup);
    if (near) continue;
    packs.push({
      x: anchor.x,
      y: anchor.y,
      label: `pack:${zone.id}`,
      priority: true,
    });
  }
  for (const live of livePacks ?? []) {
    if (!Number.isFinite(live?.x) || !Number.isFinite(live?.y)) continue;
    // A pack straddling the zone edge still belongs to the fight: clamp its
    // centroid inside the zone instead of dropping it.
    addPack(
      Math.min(zone.x + zone.w - 0.5, Math.max(zone.x + 0.5, live.x)),
      Math.min(zone.y + zone.h - 0.5, Math.max(zone.y + 0.5, live.y)),
      Number.isFinite(live.count) ? { count: live.count } : undefined,
    );
  }
  const grid = sweepPoints(zone, step, offset).filter(
    (point) => !packs.some((p) => Math.hypot(p.x - point.x, p.y - point.y) < cleanup),
  );
  return [...packs, ...grid];
}

/**
 * Nearest sweep point not yet visited (visited keys are `x,y` strings).
 * Points flagged `priority` (the zone's monster packs) are taken before the
 * rest of the grid, nearest first inside each group.
 */
export function nextSweepPoint(points, hero, visited) {
  if (!hero || !Array.isArray(points)) return null;
  let best = null;
  let bestRank = Number.POSITIVE_INFINITY;
  let bestD = Number.POSITIVE_INFINITY;
  for (const point of points) {
    if (visited?.has(`${point.x.toFixed(1)},${point.y.toFixed(1)}`)) continue;
    const rank = point.priority ? 0 : 1;
    const d = Math.hypot(point.x - hero.x, point.y - hero.y);
    if (rank < bestRank || (rank === bestRank && d < bestD)) {
      bestRank = rank;
      bestD = d;
      best = point;
    }
  }
  return best;
}

/**
 * Kill work a quest still asks for, as `family -> count`.
 * A quest states this either as a flat `objective` or, for the shipped Act I
 * content, as `steps` with `kill_count` triggers. Reading only `objective`
 * left every step-based quest forever "not ready", so the bot collected 49
 * kills and never turned sq49 in.
 */
export function questKillWants(quest) {
  const wanted = new Map();
  const add = (family, count) => {
    if (!family) return;
    wanted.set(family, (wanted.get(family) ?? 0) + Math.max(1, Number(count) || 1));
  };
  const objective = quest?.objective;
  if (objective && (objective.type === 'kill' || objective.type === 'collect') && objective.target) {
    add(objective.target, objective.count ?? 1);
  }
  for (const step of Array.isArray(quest?.steps) ? quest.steps : []) {
    const kind = step?.kind ?? step?.trigger?.type;
    const killStep = kind === 'kill' || kind === 'collect' || step?.trigger?.type === 'kill_count';
    if (!killStep) continue;
    add(step.target ?? step.trigger?.ref, step.count ?? step.trigger?.count ?? 1);
  }
  return wanted;
}

/**
 * Kill families still outstanding for accepted, unfinished quests.
 * `remaining` is what the next zone plan has to supply.
 */
export function questKillNeeds(input) {
  const quests = Array.isArray(input?.quests) ? input.quests : [];
  const accepted =
    input?.accepted instanceof Set
      ? input.accepted
      : new Set(Object.keys(input?.accepted ?? {}).filter((id) => input.accepted[id]));
  const completed = new Set(input?.completed ?? []);
  const blocked = new Set(input?.blocked ?? []);
  const kills = input?.kills ?? {};
  const totals = new Map();
  for (const quest of quests) {
    if (!quest || completed.has(quest.id) || blocked.has(quest.id)) continue;
    if (!accepted.has(quest.id)) continue;
    // A quest only counts kills banked since it was accepted (run 6, D2);
    // callers pass that per-quest tally as `killsSince`, falling back to the
    // lifetime counter for old call sites.
    const since = quest.killsSince ?? kills;
    for (const [family, count] of questKillWants(quest)) {
      const seen = totals.get(family) ?? { need: 0, have: Number.POSITIVE_INFINITY };
      seen.need += count;
      // The least-advanced quest is the one still worth hunting.
      seen.have = Math.min(seen.have, since[family] ?? 0);
      totals.set(family, seen);
    }
  }
  return [...totals]
    .map(([family, { need, have }]) => ({
      family,
      remaining: need - (Number.isFinite(have) ? have : 0),
    }))
    .filter((need) => need.remaining > 0);
}

/**
 * What the quest log wants next, in the order a player would do it:
 * turn-ins for finished objectives first, then accepts for unlocked quests.
 *
 * @param {{
 *   quests: Array<{id:string,giver:string,unlocks_after?:string,objective?:{type:string,target?:string,count?:number}}>,
 *   npcs: Record<string,{x:number,y:number,name?:string}>,
 *   accepted: Record<string, boolean>,
 *   completed: string[],
 *   kills: Record<string, number>,
 *   unlocked: string[] | Set<string>,
 * }} input
 */
export function questPlan(input) {
  const quests = Array.isArray(input?.quests) ? input.quests : [];
  const npcs = input?.npcs ?? {};
  const accepted = input?.accepted ?? {};
  const completed = new Set(input?.completed ?? []);
  const kills = input?.kills ?? {};
  const unlocked = input?.unlocked instanceof Set ? input.unlocked : new Set(input?.unlocked ?? []);
  const done = (quest) => completed.has(quest.id);
  const npcOf = (quest) => npcs[quest.giver] ?? null;
  // A quest states its kill work either as a flat `objective` or, for the
  // shipped Act I content, as `steps` with `kill_count` triggers.
  const wantedKills = (quest) => questKillWants(quest);
  const ready = (quest) => {
    const wanted = wantedKills(quest);
    if (wanted.size === 0) return false;
    // `kill` and `collect` objectives both advance from the family counter, but
    // only from kills earned after this quest was accepted (run 6, D2).
    const since = quest.killsSince ?? kills;
    for (const [family, count] of wanted) {
      if ((since[family] ?? 0) < count) return false;
    }
    return true;
  };

  const jobs = [];
  for (const quest of quests) {
    if (done(quest)) continue;
    const npc = npcOf(quest);
    if (!npc) continue;
    if (accepted[quest.id]) {
      if (ready(quest)) {
        jobs.push({
          questId: quest.id,
          npcId: quest.giver,
          x: npc.x,
          y: npc.y,
          name: npc.name ?? quest.giver,
          kind: 'turnin',
        });
      }
      continue;
    }
    const gate = quest.unlocks_after;
    if (gate && !unlocked.has(gate)) continue;
    jobs.push({
      questId: quest.id,
      npcId: quest.giver,
      x: npc.x,
      y: npc.y,
      name: npc.name ?? quest.giver,
      kind: 'accept',
    });
  }
  const rank = { turnin: 0, accept: 1 };
  jobs.sort((a, b) => rank[a.kind] - rank[b.kind]);
  return jobs;
}

/**
 * Class skill to press this tick, or null.
 *
 * The class kits are three skills each (warrior Q/W/E, mage, archer, necro).
 * A skill is worth using when it is off cooldown, the hero can pay its mana and
 * the situation matches: damage skills when the nearest foe is inside their
 * reach, defensive/self skills only when the hero is actually under pressure.
 * `index` is the slot the game's own `triggerHeroSkill` takes.
 *
 * @param {{
 *   hero: {x:number,y:number,hp:number,maxHp:number,mana:number}|null,
 *   enemies?: Array<{x:number,y:number,hp:number,dist?:number}>,
 *   skills?: Array<{index:number,id:string,ready?:boolean,range?:number,cost?:number,kind?:string}>,
 * }} input
 * @returns {{index:number,id:string,why:string}|null}
 */
export function chooseSkill(input) {
  const hero = input?.hero;
  const skills = Array.isArray(input?.skills) ? input.skills : [];
  if (!hero || skills.length === 0) return null;
  const enemies = Array.isArray(input?.enemies) ? input.enemies : [];
  const nearest = enemies[0] ?? null;
  if (!nearest || !Number.isFinite(nearest.x)) return null;
  const dist = Number.isFinite(nearest.dist) ? nearest.dist : Math.hypot(nearest.x - hero.x, nearest.y - hero.y);
  const hpRatio = hero.maxHp > 0 ? hero.hp / hero.maxHp : 1;
  const mana = Number(hero.mana ?? 0);
  const crowd = enemies.filter(
    (foe) => Number.isFinite(foe.x) && Math.hypot(foe.x - hero.x, foe.y - hero.y) <= 3.5,
  ).length;

  for (const skill of skills) {
    if (!skill || skill.ready === false) continue;
    if (Number(skill.cost ?? 0) > mana) continue;
    const range = Number.isFinite(skill.range) ? Number(skill.range) : 0;
    const kind = String(skill.kind ?? 'damage');
    if (kind === 'defence') {
      // A shield/ward is wasted on a healthy hero; take it when the pack is on
      // top of them or health is already slipping.
      if (hpRatio > 0.75 && crowd < 2) continue;
    } else if (kind === 'escape') {
      if (hpRatio > 0.3) continue;
    } else if (kind === 'self') {
      if (hpRatio > 0.75) continue;
    } else if (range > 0 && dist > range) {
      continue;
    }
    return {
      index: Number(skill.index ?? 0),
      id: String(skill.id ?? 'skill'),
      why: `skill:${skill.id ?? 'skill'}@${dist.toFixed(1)}`,
    };
  }
  return null;
}

/**
 * Spell to cast at the current foe (or at the hero, for a heal), or null.
 *
 * Only spells the hero actually knows are passed in. A spell is cast when the
 * mana is there, the reach covers the foe and the swing would not do the job
 * first. AoE (ground / multi) is preferred against two or more foes and
 * elites; otherwise the cheapest single-target bolt wins.
 *
 * @param {{
 *   hero: {x:number,y:number,hp:number,maxHp:number,mana:number}|null,
 *   enemies?: Array<{x:number,y:number,hp:number,dist?:number,elite?:boolean}>,
 *   spells?: Array<{id:number,name:string,cost:number,reach:number,tk:number,heal?:boolean}>,
 *   manaReserve?: number,
 * }} input
 * @returns {{id:number,name:string,why:string}|null}
 */
export function chooseSpell(input) {
  const hero = input?.hero;
  const spells = Array.isArray(input?.spells) ? input.spells : [];
  if (!hero || spells.length === 0) return null;
  const mana = Number(hero.mana ?? 0);
  const reserve = Math.max(0, Number(input?.manaReserve ?? 0));
  const hpRatio = hero.maxHp > 0 ? hero.hp / hero.maxHp : 1;
  const enemies = Array.isArray(input?.enemies) ? input.enemies : [];
  const nearest = enemies[0] ?? null;
  const dist = nearest
    ? Number.isFinite(nearest.dist)
      ? nearest.dist
      : Math.hypot(nearest.x - hero.x, nearest.y - hero.y)
    : Number.POSITIVE_INFINITY;
  const crowd = nearest
    ? enemies.filter((foe) => Number.isFinite(foe.x) && Math.hypot(foe.x - nearest.x, foe.y - nearest.y) <= 3.5).length
    : 0;

  // A heal beats a bolt: the hero casts it on themselves, the game's Ally
  // targeting picks the lowest-health friend.
  if (hpRatio < HEAL_AT) {
    const heal = spells.find((sp) => sp && sp.heal && Number(sp.cost) + reserve <= mana);
    if (heal)
      return {
        id: Number(heal.id),
        name: String(heal.name ?? 'heal'),
        why: `heal:${heal.name ?? 'heal'}@${Math.round(hpRatio * 100)}%`,
      };
  }

  if (!nearest || !Number.isFinite(dist) || dist < SPELL_MIN_RANGE) return null;
  const usable = spells.filter(
    (sp) =>
      sp && !sp.heal && Number(sp.cost) + reserve <= mana && (Number(sp.reach) <= 0 || dist <= Number(sp.reach) + 0.5),
  );
  if (usable.length === 0) return null;
  const aoeWanted = crowd >= 2 || nearest.elite === true;
  const aoe = usable.filter((sp) => sp.tk === 2 || sp.tk === 3);
  const pool = aoeWanted && aoe.length > 0 ? aoe : usable;
  const best = pool.reduce((pick, sp) => (Number(sp.cost) < Number(pick.cost) ? sp : pick));
  return {
    id: Number(best.id),
    name: String(best.name ?? 'spell'),
    why: `spell:${best.name ?? 'spell'}@${dist.toFixed(1)}`,
  };
}

/**
 * Mercenary worth hiring in town, or null. The game allows one at a time; a
 * cut of the purse is kept back so the hero can still restock draughts.
 *
 * @param {{
 *   gold: number,
 *   mercs?: Array<{index:number,price:number,name?:string,hired?:boolean}>,
 *   activeMerc?: boolean,
 *   reserveGold?: number,
 *   maxMercs?: number,
 * }} input
 * @returns {{index:number,price:number,name:string,why:string}|null}
 */
export function chooseMercHire(input) {
  if (input?.activeMerc) return null;
  const max = Math.max(0, Number(input?.maxMercs ?? 1));
  if (max <= 0) return null;
  const gold = Number(input?.gold ?? 0);
  if (!Number.isFinite(gold)) return null;
  const reserve = Math.max(0, Number(input?.reserveGold ?? MERC_RESERVE_GOLD));
  const offers = (Array.isArray(input?.mercs) ? input.mercs : [])
    .filter(
      (m) =>
        m && !m.hired && Number.isFinite(Number(m.price)) && Number(m.price) >= 0 && Number(m.price) + reserve <= gold,
    )
    .sort((a, b) => Number(a.price) - Number(b.price));
  const best = offers[0];
  if (!best) return null;
  return {
    index: Number(best.index ?? 0),
    price: Number(best.price),
    name: String(best.name ?? 'merc'),
    why: `hire:${best.name ?? 'merc'}@${best.price}g`,
  };
}

/**
 * Loot worth selling: anything the caller did not flag `keep`. The caller
 * decides what is an upgrade; the brain only refuses to sell the good stuff.
 *
 * @param {{items?: Array<{slot:number,id:number,name?:string,price?:number,keep?:boolean}>}} input
 * @returns {{slots:number[],total:number,why:string}|null}
 */
export function chooseSale(input) {
  const items = Array.isArray(input?.items) ? input.items : [];
  const sell = items.filter((item) => item && !item.keep && Number.isFinite(Number(item.slot)));
  if (sell.length === 0) return null;
  const total = sell.reduce((sum, item) => sum + Number(item.price ?? 0), 0);
  return {
    slots: sell.map((item) => Number(item.slot)),
    total,
    why: `sell:${sell.length}@${total}g`,
  };
}

/**
 * What to buy at the counter: draughts first, then a mana draught when the
 * hero actually casts. Prices are the shelf's, so the caller passes what the
 * snapshot says; nothing is bought when the purse would not survive it.
 *
 * @param {{
 *   gold: number,
 *   needs?: {heal?:number,mana?:number},
 *   offers?: Array<{slot:number,name:string,price:number,kind?:string}>,
 *   reserveGold?: number,
 * }} input
 * @returns {{slots:number[],total:number,why:string}|null}
 */
export function choosePurchase(input) {
  const needs = input?.needs ?? {};
  const offers = Array.isArray(input?.offers) ? input.offers : [];
  const gold = Number(input?.gold ?? 0);
  const reserve = Math.max(0, Number(input?.reserveGold ?? 0));
  let budget = gold - reserve;
  if (!Number.isFinite(budget) || budget <= 0) return null;
  const want = {
    heal: Math.max(0, Number(needs.heal ?? 0)),
    mana: Math.max(0, Number(needs.mana ?? 0)),
  };
  const picks = [];
  for (const offer of offers) {
    if (!offer || !Number.isFinite(Number(offer.price))) continue;
    const kind = String(offer.kind ?? '');
    const left = kind === 'heal' ? want.heal : kind === 'mana' ? want.mana : 0;
    if (left <= 0) continue;
    const price = Number(offer.price);
    if (price <= 0 || price > budget) continue;
    const count = Math.min(left, Math.floor(budget / price));
    for (let i = 0; i < count; i++) picks.push(Number(offer.slot));
    budget -= count * price;
    if (kind === 'heal') want.heal -= count;
    else want.mana -= count;
  }
  if (picks.length === 0) return null;
  return {
    slots: picks,
    total: picks.reduce((sum, slot) => {
      const offer = offers.find((o) => Number(o.slot) === slot);
      return sum + Number(offer?.price ?? 0);
    }, 0),
    why: `buy:${picks.length}`,
  };
}

/**
 * Combat / travel / retreat decision for one tick.
 *
 * @param {{
 *   hero: {x:number,y:number,hp:number,maxHp:number,potions:number}|null,
 *   enemies?: Array<{x:number,y:number,hp:number,family:string,dist:number}>,
 *   prompt?: {open:boolean,title?:string},
 *   objective?: {x:number,y:number,label?:string,interact?:boolean}|null,
 *   retreatTo?: {x:number,y:number,label?:string}|null,
 *   retreat?: boolean,
 * }} snap
 */
export function decide(snap, ctx = {}) {
  const keys = emptyKeys();
  if (!snap || !snap.hero) {
    return {
      keys,
      drink: false,
      reason: 'no-hero',
      distance: null,
      retreat: false,
      skill: null,
      spell: null,
    };
  }
  if (snap.prompt && snap.prompt.open) {
    keys.interact = true;
    return {
      keys,
      drink: false,
      reason: 'prompt',
      distance: null,
      retreat: false,
      skill: null,
      spell: null,
    };
  }

  const hero = snap.hero;
  const enemies = Array.isArray(snap.enemies) ? snap.enemies : [];
  const objective = ctx.objective ?? snap.objective ?? null;
  const nearest = enemies.find((e) => Number.isFinite(e.x) && Number.isFinite(e.y)) ?? null;
  const hpRatio = hero.maxHp > 0 ? hero.hp / hero.maxHp : 1;
  const bossNearby = enemies.some(e => (e.rank === 'boss' || e.rank === 'superUnique') && Math.hypot(e.x - hero.x, e.y - hero.y) <= 12);
  const drink = hpRatio < (bossNearby ? 0.75 : LOW_HP) && (hero.potions ?? 0) > 0;
  const danger = nearest ? Math.hypot(nearest.x - hero.x, nearest.y - hero.y) : Number.POSITIVE_INFINITY;

  // Retreat beats everything: at critical health, or told to fall back (low
  // supply / a boss is too strong). No "only if a foe is close" test here -
  // half-turning back is how a walker gets stuck between two goals.
  const mustFlee = (hpRatio <= CRITICAL_HP && ctx.safe !== true) || ctx.retreat === true;
  if (mustFlee) {
    const to = ctx.retreatTo;
    if (to && Number.isFinite(to.x) && Number.isFinite(to.y)) {
      const distance = moveToward(keys, hero, to.x, to.y, 0.9);
      return { keys, drink, reason: 'retreat', distance, retreat: true, skill: null, spell: null };
    }
    if (nearest) {
      // No exit known: walk away from the threat instead of into it.
      const awayX = hero.x - (nearest.x - hero.x);
      const awayY = hero.y - (nearest.y - hero.y);
      const distance = moveToward(keys, hero, awayX, awayY, 0.2);
      return { keys, drink, reason: 'retreat', distance, retreat: true, skill: null, spell: null };
    }
    return { keys, drink, reason: 'retreat', distance: null, retreat: true, skill: null, spell: null };
  }

  // A hero on the way somewhere does not stop for distant foes: walking into
  // every wandering pack on the road is how a level-2 character dies. Only a
  // foe that is nearly on top of them starts a fight; once the hero is at the
  // objective, everything nearby is fair game.
  const objectiveFar =
    objective !== null && Number.isFinite(objective?.x) && Math.hypot(objective.x - hero.x, objective.y - hero.y) > 14;
  // An authored objective outranks trash: walk to it and only swing at what blocks the tile in
  // front of the hero (or when the hero is hurt and needs the room). Run 4 killed 410 foes for
  // five objectives because every pack on the road counted as "fair game" near the goal.
  const objectiveLocked = typeof objective?.label === 'string' && objective.label.startsWith('objective:');
  const engageRange = objectiveLocked
    ? hpRatio < 0.4
      ? ENGAGE_RANGE
      : 2.2
    : objective === null || objective === undefined
      ? IDLE_HUNT_RANGE
      : objectiveFar
        ? ROAD_ENGAGE_RANGE
        : ENGAGE_RANGE;
  // Skills and spells are only worth the mana once the hero is actually
  // engaging: casting on the road burns a mage's pool before the pack arrives.
  const kit =
    nearest && danger <= engageRange
      ? {
          skill: chooseSkill({
            hero,
            enemies,
            skills: Array.isArray(ctx.skills) ? ctx.skills : [],
          }),
          spell: chooseSpell({
            hero,
            enemies,
            spells: Array.isArray(ctx.spells) ? ctx.spells : [],
            manaReserve: ctx.manaReserve,
          }),
        }
      : { skill: null, spell: null };
  const reply = (fields) => ({
    ...fields,
    skill: kit.skill,
    spell: kit.spell,
  });
  const crowd = nearest
    ? enemies.filter((e) => Number.isFinite(e.x) && Math.hypot(e.x - hero.x, e.y - hero.y) <= CROWD_RANGE)
    : [];
  // Surrounded and hurt: back out of the pack while still swinging at whatever
  // is in reach. Standing still and trading with three or more foes at once is
  // a death sentence at Act I levels.
  if (nearest && crowd.length >= 3 && hpRatio < 0.55) {
    const cx = crowd.reduce((sum, e) => sum + e.x, 0) / crowd.length;
    const cy = crowd.reduce((sum, e) => sum + e.y, 0) / crowd.length;
    const distance = moveToward(keys, hero, hero.x * 2 - cx, hero.y * 2 - cy, 0.4);
    if (danger <= ATTACK_RANGE) keys.attack = true;
    return reply({
      keys,
      drink,
      reason: 'kite',
      distance,
      retreat: false,
    });
  }

  if (danger <= engageRange) {
    const stop = danger <= 1.5 ? 0 : 0.8;
    moveToward(keys, hero, nearest.x, nearest.y, stop);
    if (danger <= ATTACK_RANGE) keys.attack = true;
    return reply({
      keys,
      drink,
      reason: 'fight',
      distance: danger,
      retreat: false,
    });
  }
  if (objective && Number.isFinite(objective.x) && Number.isFinite(objective.y)) {
    const distance = moveToward(keys, hero, objective.x, objective.y);
    if (distance <= ARRIVE_RANGE && objective.interact) {
      keys.interact = true;
      return reply({
        keys,
        drink,
        reason: 'arrive',
        distance,
        retreat: false,
      });
    }
    return reply({ keys, drink, reason: 'objective', distance, retreat: false });
  }

  return reply({
    keys,
    drink,
    reason: 'idle',
    distance: null,
    retreat: false,
  });
}

function moveToward(keys, hero, x, y, deadzone = 0.8) {
  const dx = x - hero.x;
  const dy = y - hero.y;
  if (dx > deadzone) keys.right = true;
  else if (dx < -deadzone) keys.left = true;
  if (dy > deadzone) keys.down = true;
  else if (dy < -deadzone) keys.up = true;
  return Math.hypot(dx, dy);
}

/**
 * Something to tell the Scribe when the walker stops making progress.
 * Returns null while things are moving, so callers only write real stalls.
 */
export function stallReport(input) {
  const stalledMs = Number(input?.stalledMs ?? 0);
  const limit = Number(input?.limitMs ?? 60_000);
  if (!Number.isFinite(stalledMs) || stalledMs < limit) return null;
  const where = input?.zone ?? input?.target ?? 'world';
  const suffix = input?.zone && input?.target ? ` (${input.target})` : '';
  return {
    kind: 'stuck',
    detail: `no progress for ${Math.round(stalledMs / 1000)}s in ${where}${suffix}`,
    value: Math.round(stalledMs / 1000),
    zone: input?.zone ?? undefined,
  };
}

/** Pathing gave up on a target: worth a `nav_failed:<target>` event. */
export function navFailure(input) {
  const tries = Number(input?.tries ?? 0);
  if (!Number.isFinite(tries) || tries < Number(input?.limit ?? 3)) return null;
  const target = input?.target ?? 'unknown';
  return {
    kind: `nav_failed:${target}`,
    detail: `${tries} attempts without reaching ${target}`,
    value: tries,
    zone: input?.zone ?? undefined,
  };
}

/** How long a closed town panel may take to disappear before the trip is a softlock. */
export const TOWN_PANEL_CLOSE_POLLS = 10;
export const TOWN_PANEL_CLOSE_INTERVAL_MS = 300;

/**
 * True when the town panel is really gone. `scene === "town"` is the game's own
 * `townUi.open`; a panel titled "town" also means the modal is still up (run 6,
 * D1 - a shop that never closes eats the rest of the run).
 */
export function townPanelClosed(snapshot) {
  if (!snapshot) return false;
  if (snapshot.scene === 'town') return false;
  if (snapshot.prompt?.title === 'town') return false;
  return true;
}

/**
 * Close an open town panel (shop, tavern, temple, market) and prove it closed.
 * Tries Exit, waits up to ~3 s, then retries once with Escape. Returns false and
 * emits a `softlock` event only when the panel outlives both attempts, so the
 * caller can fail the trip instead of playing on behind an invisible modal.
 */
export async function closeTownPanel(deps) {
  const {
    readSnapshot,
    clickExit = async () => {},
    pressEscape = async () => {},
    emit = async () => {},
    log = () => {},
    purpose = 'town panel',
    polls = TOWN_PANEL_CLOSE_POLLS,
    intervalMs = TOWN_PANEL_CLOSE_INTERVAL_MS,
    sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
  } = deps ?? {};

  const stillOpen = async () => !townPanelClosed(await readSnapshot());
  if (!(await stillOpen())) return true;

  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt === 0) await clickExit();
    else await pressEscape();
    for (let i = 0; i < polls; i++) {
      await sleep(intervalMs);
      if (!(await stillOpen())) return true;
    }
  }

  await emit('softlock', {
    zone: 'town',
    detail: `${purpose} stayed open after Exit and Esc`,
  });
  log(`  \u26d4 softlock: ${purpose} stayed open after Exit and Esc`);
  return false;
}
