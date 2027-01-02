import { isBlockedAt, TILE, type GameMap } from '../map';
import type { NpcDef, TownHubNpc, TownRt } from '../sim/town';
import { DAY_TICKS } from '../sim/daynight';
import {
  NPC_ROUTINES,
  ROUTINE_PHASES,
  ROUTINE_TOWNS,
  activeRoutineTalk,
  resolveRoutineContext,
  resolveRoutinePhase,
  routineForNpc,
  routinePhaseAt,
  routinePhaseBounds,
  type NpcRoutineDef,
  type RoutineAnim,
  type RoutinePhase,
  type RoutineTalk,
} from '../data/npc-routines';

export interface TownNpcDescriptor {
  id?: string;
  name?: string;
  role?: string;
  pose?: string;
  text?: string;
  x: number;
  y: number;
  hasQuest?: boolean;
}

export interface NpcPoint {
  readonly x: number;
  readonly y: number;
}

export interface TownNpcPatrolPlan {
  readonly key: string;
  readonly seed: number;
  readonly anchored: boolean;
  readonly home: NpcPoint;
  readonly waypoints: readonly NpcPoint[];
  readonly speedPxPerSec: number;
  readonly pauseSecs: readonly number[];
  readonly walkSecs: readonly number[];
  readonly legFacingX: readonly (1 | -1)[];
  readonly cycleSec: number;
  readonly phaseSec: number;
  readonly breathPhase: number;
}

export interface TownNpcMotionSample {
  /** World tile-center X (multiply by TILE for pixels). */
  readonly x: number;
  /** World tile-center Y (multiply by TILE for pixels). */
  readonly y: number;
  readonly moving: boolean;
  /** Horizontal sprite facing: 1 = right/default, -1 = flipped left. */
  readonly facingX: 1 | -1;
  /** 16-direction index for UnitSprite fallback (4 = facing viewer). */
  readonly dir16: number;
  /** Vertical step bob offset in pixels (<= 0, lifts gently on each step). */
  readonly stepBobPx: number;
  /** Vertical scale multiplier for subtle idle breathing (1 when walking/reducedMotion). */
  readonly breathScaleY: number;
  /** Horizontal scale multiplier (tiny inverse breath or 1). */
  readonly breathScaleX: number;
}

/** Minimum and maximum stroll pace (px/s) for patrolling ambient NPCs. */
export const NPC_PACE_MIN_PX = 28;
export const NPC_PACE_MAX_PX = 38;
/** Minimum and maximum pause duration (s) at each patrol stop. */
export const NPC_PAUSE_MIN_SEC = 5;
export const NPC_PAUSE_MAX_SEC = 10;
/** Default facing toward viewer for UnitSprite fallback. */
const FACING_VIEWER = 4;

const ANCHORED_TEXT_RE =
  /\b(peddler|merrin|reeve|marlow|blacksmith|smith|forgemaster|armorer|armourer|weaponsmith|merchant|trader|quartermaster|quartermistress|innkeeper|barkeep|alchemist|healer|priest|scholar|archivist|marshal|bailiff|master-at-arms|captain|ferryman|tollkeeper|harbormaster|pilot|miller|edda|warden|wellwright|artificer|sapper|gunner|scout)\b/i;

const AMBIENT_NPC_ID_RE =
  /^(?:town-\d+-(?:patron|guard-gate|guard-watch)|npc-(?:gate|drover|cistern|apprentice|outrider|handler)-)/i;

/** Deterministic 32-bit FNV-1a + Murmur finalizer hash (never uses Math.random). */
export function hashNpcSeed(key: string): number {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h = Math.imul(h ^ key.charCodeAt(i), 16777619);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** Deterministic float in [0, 1) from an NPC seed and salt. */
export function hashUnit(seed: number, salt: number): number {
  let h = (seed ^ Math.imul(salt | 0, 0x9e3779b1)) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** True when an NPC is a quest giver, merchant, smith, leader, or fixed-station role. */
export function isAnchoredTownNpc(npc: TownNpcDescriptor): boolean {
  if (npc.hasQuest) return true;
  if (npc.pose === 'anvil' || npc.pose === 'counter' || npc.pose === 'altar' || npc.pose === 'instruct') return true;
  if (npc.role === 'smith' || npc.role === 'innkeeper' || npc.role === 'priest' || npc.role === 'mage' || npc.role === 'teacher') {
    return true;
  }
  const id = npc.id?.trim() ?? '';
  if (id.length > 0 && !AMBIENT_NPC_ID_RE.test(id)) {
    return true;
  }
  const label = `${id} ${npc.name ?? ''} ${npc.role ?? ''} ${npc.text ?? ''}`;
  return ANCHORED_TEXT_RE.test(label);
}

/**
 * Checks whether the straight line between two tile-center points (x0, y0) and (x1, y1)
 * stays strictly on walkable tiles (`!isBlockedAt`) without cutting across blocked corners.
 */
export function isSegmentWalkable(
  map: GameMap,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): boolean {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const dist = Math.hypot(dx, dy);
  const steps = Math.max(2, Math.ceil(dist * 6));
  let prevTx = Math.floor(x0);
  let prevTy = Math.floor(y0);
  if (isBlockedAt(map, prevTx, prevTy)) return false;

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const x = x0 + dx * t;
    const y = y0 + dy * t;
    const tx = Math.floor(x);
    const ty = Math.floor(y);
    if (isBlockedAt(map, tx, ty)) return false;
    if (tx !== prevTx && ty !== prevTy) {
      // Prevent corner-clipping through diagonal walls, trees, or building footprints.
      if (isBlockedAt(map, tx, prevTy) || isBlockedAt(map, prevTx, ty)) return false;
    }
    prevTx = tx;
    prevTy = ty;
  }
  return true;
}

function openNeighborCount(map: GameMap, tx: number, ty: number): number {
  let count = 0;
  if (!isBlockedAt(map, tx + 1, ty)) count++;
  if (!isBlockedAt(map, tx - 1, ty)) count++;
  if (!isBlockedAt(map, tx, ty + 1)) count++;
  if (!isBlockedAt(map, tx, ty - 1)) count++;
  return count;
}

/**
 * Builds a deterministic calm patrol route of 2-3 walkable tile-center waypoints near `(homeTileX, homeTileY)`.
 * Returns `[home]` when no nearby walkable route exists.
 */
export function buildNpcPatrolWaypoints(
  map: GameMap,
  homeTileX: number,
  homeTileY: number,
  seed: number,
): NpcPoint[] {
  const hx = Math.floor(homeTileX);
  const hy = Math.floor(homeTileY);
  const home: NpcPoint = { x: hx + 0.5, y: hy + 0.5 };
  if (isBlockedAt(map, hx, hy)) return [home];

  const minDist = 1.75;
  const maxDist = 4.25;
  const candidates: Array<{ pt: NpcPoint; score: number }> = [];

  for (let dy = -4; dy <= 4; dy++) {
    for (let dx = -4; dx <= 4; dx++) {
      if (dx === 0 && dy === 0) continue;
      const dist = Math.hypot(dx, dy);
      if (dist < minDist || dist > maxDist) continue;
      const tx = hx + dx;
      const ty = hy + dy;
      if (isBlockedAt(map, tx, ty)) continue;
      const pt: NpcPoint = { x: tx + 0.5, y: ty + 0.5 };
      if (!isSegmentWalkable(map, home.x, home.y, pt.x, pt.y)) continue;
      const openness = openNeighborCount(map, tx, ty);
      const jitter = hashUnit(seed, tx * 1009 + ty * 97);
      // Prefer open tiles so NPCs stroll through squares/lanes rather than corners.
      candidates.push({ pt, score: openness * 0.25 + jitter });
    }
  }

  if (candidates.length === 0) return [home];
  candidates.sort((a, b) => b.score - a.score);

  const p1 = candidates[0]!.pt;
  const wantThreeStops = hashUnit(seed, 71) < 0.65;
  if (wantThreeStops && candidates.length >= 2) {
    for (let i = 1; i < candidates.length; i++) {
      const p2 = candidates[i]!.pt;
      const d12 = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      if (d12 < minDist) continue;
      if (
        isSegmentWalkable(map, p1.x, p1.y, p2.x, p2.y) &&
        isSegmentWalkable(map, p2.x, p2.y, home.x, home.y)
      ) {
        return [home, p1, p2];
      }
    }
  }

  return [home, p1];
}

function buildPlan(
  key: string,
  npc: TownNpcDescriptor,
  map: GameMap,
  anchored: boolean,
): TownNpcPatrolPlan {
  const seed = hashNpcSeed(key);
  const home: NpcPoint = { x: Math.floor(npc.x) + 0.5, y: Math.floor(npc.y) + 0.5 };
  const breathPhase = hashUnit(seed, 5) * Math.PI * 2;
  const waypoints = anchored ? [home] : buildNpcPatrolWaypoints(map, npc.x, npc.y, seed);

  if (anchored || waypoints.length < 2) {
    return {
      key,
      seed,
      anchored: true,
      home,
      waypoints: [home],
      speedPxPerSec: 0,
      pauseSecs: [0],
      walkSecs: [0],
      legFacingX: [1],
      cycleSec: 0,
      phaseSec: 0,
      breathPhase,
    };
  }

  const speedPxPerSec =
    NPC_PACE_MIN_PX + hashUnit(seed, 11) * (NPC_PACE_MAX_PX - NPC_PACE_MIN_PX);
  const speedTilesPerSec = speedPxPerSec / TILE;
  const n = waypoints.length;
  const pauseSecs: number[] = [];
  const walkSecs: number[] = [];
  const legFacingX: (1 | -1)[] = [];
  let lastHorizontal: 1 | -1 = 1;

  for (let i = 0; i < n; i++) {
    const a = waypoints[i]!;
    const b = waypoints[(i + 1) % n]!;
    const dist = Math.hypot(b.x - a.x, b.y - a.y);
    const pause =
      NPC_PAUSE_MIN_SEC + hashUnit(seed, 100 + i) * (NPC_PAUSE_MAX_SEC - NPC_PAUSE_MIN_SEC);
    pauseSecs.push(pause);
    walkSecs.push(Math.max(0.25, dist / speedTilesPerSec));
    const dx = b.x - a.x;
    if (Math.abs(dx) > 0.05) lastHorizontal = dx >= 0 ? 1 : -1;
    legFacingX.push(lastHorizontal);
  }
  // Ensure the first stop's arrival facing matches the final returning leg if vertical.
  if (Math.abs(waypoints[1]!.x - waypoints[0]!.x) <= 0.05) {
    legFacingX[0] = legFacingX[n - 1] ?? 1;
  }

  const cycleSec = pauseSecs.reduce((acc, v, i) => acc + v + walkSecs[i]!, 0);
  const phaseSec = hashUnit(seed, 23) * cycleSec;

  return {
    key,
    seed,
    anchored: false,
    home,
    waypoints,
    speedPxPerSec,
    pauseSecs,
    walkSecs,
    legFacingX,
    cycleSec,
    phaseSec,
    breathPhase,
  };
}

/** Stable identifier key for an NPC within a town list. */
export function townNpcSeedKey(
  townKey: string,
  npc: TownNpcDescriptor,
  index: number,
): string {
  const id = npc.id?.trim();
  if (id) return `${townKey}:${id}`;
  const name = (npc.name ?? npc.role ?? 'villager').trim().toLowerCase();
  return `${townKey}:${index}:${name}:${Math.floor(npc.x)},${Math.floor(npc.y)}`;
}

/**
 * Computes patrol plans for all NPCs in one town:
 * - Quest givers, merchants, smiths, priests, leaders stay anchored with subtle breathing.
 * - ~35-50% (target ~43%) of ambient villagers and guards receive calm walkable 2-3 point routes.
 */
export function createTownNpcPlans(
  townKey: string,
  npcs: readonly TownNpcDescriptor[],
  map: GameMap,
): TownNpcPatrolPlan[] {
  const keys = npcs.map((npc, i) => townNpcSeedKey(townKey, npc, i));
  const anchoredFlags = npcs.map((npc) => isAnchoredTownNpc(npc));
  const ambientIndices: number[] = [];
  for (let i = 0; i < npcs.length; i++) {
    if (!anchoredFlags[i]) ambientIndices.push(i);
  }

  // Deterministic rank over ambient villagers/guards so ~35-50% patrol.
  const rankedAmbient = ambientIndices
    .map((index) => ({
      index,
      rank: hashNpcSeed(`${keys[index]}#patrol`),
      waypoints: buildNpcPatrolWaypoints(map, npcs[index]!.x, npcs[index]!.y, hashNpcSeed(keys[index]!)),
    }))
    .filter((entry) => entry.waypoints.length >= 2)
    .sort((a, b) => a.rank - b.rank || a.index - b.index);

  const totalAmbient = ambientIndices.length;
  let targetPatrols = 0;
  if (totalAmbient >= 4) {
    const minP = Math.ceil(totalAmbient * 0.35);
    const maxP = Math.floor(totalAmbient * 0.5);
    targetPatrols = Math.max(minP, Math.min(maxP, Math.round(totalAmbient * 0.43)));
  } else if (totalAmbient >= 2) {
    targetPatrols = 1;
  } else if (totalAmbient === 1) {
    targetPatrols = (hashNpcSeed(`${keys[ambientIndices[0]!]!}#patrol`) % 100) < 43 ? 1 : 0;
  }

  const patrollingSet = new Set<number>();
  for (let i = 0; i < Math.min(targetPatrols, rankedAmbient.length); i++) {
    patrollingSet.add(rankedAmbient[i]!.index);
  }

  return npcs.map((npc, i) =>
    buildPlan(keys[i]!, npc, map, anchoredFlags[i]! || !patrollingSet.has(i)),
  );
}

/**
 * Pure deterministic evaluation of an NPC's position, facing, step bob, and idle breathing
 * as a function of `timeSec`. Calling with the same `timeSec` (dt = 0) yields identical output.
 */
export function evaluateTownNpcMotion(
  plan: TownNpcPatrolPlan,
  timeSec: number,
  reducedMotion = false,
): TownNpcMotionSample {
  const safeTime = Number.isFinite(timeSec) && timeSec >= 0 ? timeSec : 0;
  const breathWave = reducedMotion ? 0 : Math.sin(safeTime * 2.1 + plan.breathPhase);

  if (plan.anchored || plan.waypoints.length < 2 || plan.cycleSec <= 0) {
    return {
      x: plan.home.x,
      y: plan.home.y,
      moving: false,
      facingX: 1,
      dir16: FACING_VIEWER,
      stepBobPx: 0,
      breathScaleY: 1 + 0.016 * breathWave,
      breathScaleX: 1 - 0.006 * breathWave,
    };
  }

  const n = plan.waypoints.length;
  let t = ((safeTime + plan.phaseSec) % plan.cycleSec + plan.cycleSec) % plan.cycleSec;

  for (let i = 0; i < n; i++) {
    const pauseSec = plan.pauseSecs[i]!;
    if (t < pauseSec) {
      const stop = plan.waypoints[i]!;
      const prevLeg = (i - 1 + n) % n;
      return {
        x: stop.x,
        y: stop.y,
        moving: false,
        facingX: plan.legFacingX[prevLeg] ?? 1,
        dir16: FACING_VIEWER,
        stepBobPx: 0,
        breathScaleY: 1 + 0.016 * breathWave,
        breathScaleX: 1 - 0.006 * breathWave,
      };
    }
    t -= pauseSec;

    const walkSec = plan.walkSecs[i]!;
    if (t < walkSec) {
      const a = plan.waypoints[i]!;
      const b = plan.waypoints[(i + 1) % n]!;
      const u = walkSec > 0 ? t / walkSec : 0;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const dir16 = Math.round((Math.atan2(dy, dx) / (Math.PI * 2)) * 16 + 16) % 16;
      const stepBobPx = reducedMotion ? 0 : -Math.abs(Math.sin(t * Math.PI * 2.2)) * 2.2;
      return {
        x: a.x + dx * u,
        y: a.y + dy * u,
        moving: true,
        facingX: plan.legFacingX[i] ?? 1,
        dir16,
        stepBobPx,
        breathScaleY: 1,
        breathScaleX: 1,
      };
    }
    t -= walkSec;
  }

  return {
    x: plan.home.x,
    y: plan.home.y,
    moving: false,
    facingX: 1,
    dir16: FACING_VIEWER,
    stepBobPx: 0,
    breathScaleY: 1 + 0.016 * breathWave,
    breathScaleX: 1 - 0.006 * breathWave,
  };
}

/** Lightweight cached planner keyed by map object + town index so callers don't rebuild routes every frame. */
export class TownNpcMotionCache {
  private cachedMap: GameMap | null = null;
  private readonly plansByTown = new Map<string, TownNpcPatrolPlan[]>();

  getTownPlans(
    townKey: string,
    npcs: readonly TownNpcDescriptor[],
    map: GameMap,
  ): readonly TownNpcPatrolPlan[] {
    if (this.cachedMap !== map) {
      this.cachedMap = map;
      this.plansByTown.clear();
    }
    const existing = this.plansByTown.get(townKey);
    if (existing && existing.length === npcs.length) return existing;
    const plans = createTownNpcPlans(townKey, npcs, map);
    this.plansByTown.set(townKey, plans);
    return plans;
  }
}

export interface TownFolkEntry {
  readonly npc: NpcDef | TownHubNpc;
  readonly role: string;
  readonly offset: number;
  readonly sourceIndex: number;
  readonly defNpcIndex: number;
  readonly descriptor: TownNpcDescriptor;
}

export function resolveTownNpcRole(roleOrName: string): 'smith' | 'innkeeper' | 'mage' | 'priest' | 'guard' | 'villager' {
  const s = roleOrName.toLowerCase();
  if (s.includes('smith') || s.includes('forge') || s.includes('blacksmith')) return 'smith';
  if (s.includes('inn') || s.includes('tavern') || s.includes('keeper') || s.includes('merchant')) return 'innkeeper';
  if (s.includes('mage') || s.includes('wizard') || s.includes('arcane') || s.includes('scholar') || s.includes('scribe')) return 'mage';
  if (s.includes('priest') || s.includes('cleric') || s.includes('temple') || s.includes('healer') || s.includes('grave')) return 'priest';
  if (s.includes('guard') || s.includes('captain') || s.includes('warden') || s.includes('watch') || s.includes('sergeant') || s.includes('pikeman') || s.includes('lookout')) return 'guard';
  return 'villager';
}

export function buildTownFolkEntries(town: TownRt): TownFolkEntry[] {
  const entries: TownFolkEntry[] = [];
  const defNpcs = town.def.npcs ?? [];
  for (let i = 0; i < defNpcs.length; i++) {
    const npc = defNpcs[i]!;
    const role = resolveTownNpcRole(`${npc.name ?? ''} ${npc.text ?? ''}`);
    entries.push({
      npc,
      role,
      offset: 0,
      sourceIndex: entries.length,
      defNpcIndex: i,
      descriptor: {
        id: npc.id,
        name: npc.name,
        role,
        text: npc.text,
        x: npc.x,
        y: npc.y,
      },
    });
  }
  const hubNpcs = town.hubNpcs ?? [];
  for (let i = 0; i < hubNpcs.length; i++) {
    const npc = hubNpcs[i]!;
    entries.push({
      npc,
      role: npc.role,
      offset: npc.frameOffset,
      sourceIndex: entries.length,
      defNpcIndex: -1,
      descriptor: {
        id: npc.id,
        name: npc.name,
        role: npc.role,
        pose: npc.pose,
        x: npc.x,
        y: npc.y,
      },
    });
  }
  return entries;
}

// ---------------------------------------------------------------------------
// Phase 5 — story-driven routines for all 75 content NPCs (data: npc-routines.json)
// ---------------------------------------------------------------------------

/** Module-level routine context (truthy campaign flags + completed quest ids). */
let routineCtxSet = new Set<string>();
let routineCtxSig = '';
let routineCtxRev = 0;

/** Sets the campaign flag/quest context used by routine changes (cheap when unchanged). */
export function setTownNpcRoutineContext(
  flags?: Readonly<Record<string, unknown>> | null,
  quests?: unknown,
): number {
  const set = resolveRoutineContext(flags, quests);
  const sig = [...set].sort().join('\u0001');
  if (sig !== routineCtxSig) {
    routineCtxSig = sig;
    routineCtxSet = set;
    routineCtxRev++;
  }
  return routineCtxRev;
}

export function getTownNpcRoutineRev(): number {
  return routineCtxRev;
}

export function getTownNpcRoutineFlags(): ReadonlySet<string> {
  return routineCtxSet;
}

export interface RoutineTalkRuntime {
  with: string;
  line: string;
  reply: string;
  /** Offset target relative to the shared POI so the pair stands face to face. */
  offsetX: number;
  /** 16-dir facing toward the partner at the shared POI. */
  dir16: number;
  facingX: 1 | -1;
}

export interface CompiledRoutinePhase {
  phase: RoutinePhase;
  startTick: number;
  durationSec: number;
  activity: string;
  anim: RoutineAnim;
  line: string;
  /** `say` of the active (first matching) change for this phase, when any. */
  changeSay: string | null;
  changeNote: string | null;
  target: NpcPoint;
  startPoint: NpcPoint;
  path: readonly NpcPoint[];
  walkSec: number;
  talk?: RoutineTalkRuntime;
}

export interface TownNpcRoutinePlan {
  key: string;
  /** Present when the NPC has a story routine (75 content ids); undefined → legacy motion only. */
  def?: NpcRoutineDef;
  legacy: TownNpcPatrolPlan;
  contextRev: number;
  seed: number;
  breathPhase: number;
  pacePxPerSec: number;
  phases?: Record<RoutinePhase, CompiledRoutinePhase>;
}

export interface TownNpcRoutineSample extends TownNpcMotionSample {
  /** True when this sample comes from a story routine (false = legacy patrol/anchored fallback). */
  routine: boolean;
  phase?: RoutinePhase;
  activity?: string;
  /** Clip hint for the 16-dir sprite: walk while moving, else the phase activity clip. */
  anim?: RoutineAnim | 'walk';
  /** Ambient speech bubble line (talk line or post-quest `say`), or null. */
  bubble?: string | null;
  /** Talk partner id while a talk window is open, else null. */
  talkWith?: string | null;
  /** Active post-quest change note (for diagnostics), else null. */
  change?: string | null;
}

function safeTilePoint(map: GameMap, x: number, y: number): NpcPoint {
  const tx = Math.floor(x);
  const ty = Math.floor(y);
  if (!isBlockedAt(map, tx, ty)) return { x: tx + 0.5, y: ty + 0.5 };
  for (let r = 1; r <= 6; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (!isBlockedAt(map, tx + dx, ty + dy)) return { x: tx + dx + 0.5, y: ty + dy + 0.5 };
      }
    }
  }
  return { x: tx + 0.5, y: ty + 0.5 };
}

/** Deterministic BFS walk path (4-dir) between two points, smoothed by line-of-sight. */
function findWalkPath(map: GameMap, from: NpcPoint, to: NpcPoint): NpcPoint[] {
  const sx = Math.floor(from.x);
  const sy = Math.floor(from.y);
  const tx = Math.floor(to.x);
  const ty = Math.floor(to.y);
  if (sx === tx && sy === ty) return [to];
  if (isBlockedAt(map, sx, sy) || isBlockedAt(map, tx, ty)) return [];
  if (isSegmentWalkable(map, from.x, from.y, to.x, to.y)) return [to];

  const pad = 10;
  const x0 = Math.max(0, Math.min(sx, tx) - pad);
  const y0 = Math.max(0, Math.min(sy, ty) - pad);
  const x1 = Math.min(map.w - 1, Math.max(sx, tx) + pad);
  const y1 = Math.min(map.h - 1, Math.max(sy, ty) + pad);
  const bw = x1 - x0 + 1;
  const bh = y1 - y0 + 1;
  const prev = new Int32Array(bw * bh).fill(-1);
  const queue = new Int32Array(bw * bh);
  let qh = 0;
  let qt = 0;
  const startIdx = (sy - y0) * bw + (sx - x0);
  const goalIdx = (ty - y0) * bw + (tx - x0);
  prev[startIdx] = startIdx;
  queue[qt++] = startIdx;
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  let found = false;
  while (qh < qt) {
    const cur = queue[qh++]!;
    if (cur === goalIdx) {
      found = true;
      break;
    }
    const cx = (cur % bw) + x0;
    const cy = Math.floor(cur / bw) + y0;
    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < x0 || ny < y0 || nx > x1 || ny > y1) continue;
      if (isBlockedAt(map, nx, ny)) continue;
      const ni = (ny - y0) * bw + (nx - x0);
      if (prev[ni] !== -1) continue;
      prev[ni] = cur;
      queue[qt++] = ni;
    }
  }
  if (!found) return [];
  const raw: NpcPoint[] = [];
  let cur = goalIdx;
  for (let guard = 0; guard < bw * bh + 2; guard++) {
    const cx = (cur % bw) + x0;
    const cy = Math.floor(cur / bw) + y0;
    raw.push({ x: cx + 0.5, y: cy + 0.5 });
    if (cur === startIdx) break;
    cur = prev[cur]!;
  }
  raw.reverse();
  raw[0] = { x: from.x, y: from.y };
  raw[raw.length - 1] = { x: to.x, y: to.y };

  // Greedy line-of-sight smoothing so the NPC walks calm straight legs, not a grid staircase.
  const out: NpcPoint[] = [];
  let i = 0;
  while (i < raw.length - 1) {
    let j = raw.length - 1;
    while (j > i + 1 && !isSegmentWalkable(map, raw[i]!.x, raw[i]!.y, raw[j]!.x, raw[j]!.y)) j--;
    out.push(raw[j]!);
    i = j;
  }
  return out;
}

function pathLengthTiles(path: readonly NpcPoint[]): number {
  let len = 0;
  for (let i = 1; i < path.length; i++) {
    len += Math.hypot(path[i]!.x - path[i - 1]!.x, path[i]!.y - path[i - 1]!.y);
  }
  return len;
}

function buildRoutinePlan(
  key: string,
  npc: TownNpcDescriptor,
  legacy: TownNpcPatrolPlan,
  map: GameMap,
  contextRev: number,
): TownNpcRoutinePlan {
  const def = routineForNpc(npc.id);
  const town = def ? ROUTINE_TOWNS[def.town] : undefined;
  const seed = legacy.seed;
  const breathPhase = legacy.breathPhase;
  if (!def || !town) {
    return {
      key,
      legacy,
      contextRev,
      seed,
      breathPhase,
      pacePxPerSec: 0,
    };
  }
  const speedPxPerSec =
    NPC_PACE_MIN_PX + hashUnit(seed, 11) * (NPC_PACE_MAX_PX - NPC_PACE_MIN_PX) + 6; // calm, slightly brisker than idle patrol
  const tilesPerSec = speedPxPerSec / TILE;

  const phaseData = ROUTINE_PHASES.map((phase) => {
    const resolved = resolveRoutinePhase(def, phase, routineCtxSet);
    const poi = town.pois[resolved.spec.poi];
    let point = poi ? safeTilePoint(map, poi.x + 0.5, poi.y + 0.5) : safeTilePoint(map, npc.x + 0.5, npc.y + 0.5);
    let talkRuntime: RoutineTalkRuntime | undefined;
    const talk: RoutineTalk | undefined = activeRoutineTalk(def, phase);
    if (talk) {
      const partnerFirst = def.id < talk.with;
      const offsetX = partnerFirst ? -0.34 : 0.34;
      point = { x: point.x + offsetX, y: point.y };
      talkRuntime = {
        with: talk.with,
        line: talk.line,
        reply: talk.reply,
        offsetX,
        dir16: partnerFirst ? 0 : 8,
        facingX: partnerFirst ? 1 : -1,
      };
    }
    const [startTick, endTick] = routinePhaseBounds(phase);
    const durationSec = (endTick - startTick) / 25;
    return {
      phase,
      startTick,
      durationSec,
      activity: resolved.spec.activity,
      anim: resolved.spec.anim,
      line: resolved.spec.line,
      changeSay: resolved.change?.say ?? null,
      changeNote: resolved.change?.note ?? null,
      target: point,
      talk: talkRuntime,
    };
  });

  const phases = {} as Record<RoutinePhase, CompiledRoutinePhase>;
  for (let i = 0; i < phaseData.length; i++) {
    const cur = phaseData[i]!;
    const prev = phaseData[(i - 1 + phaseData.length) % phaseData.length]!;
    const startPoint = prev.target;
    const path = findWalkPath(map, startPoint, cur.target);
    const len = pathLengthTiles(path);
    const rawWalk = len / tilesPerSec;
    const walkSec = path.length === 0 ? 0 : Math.min(rawWalk, cur.durationSec * 0.7);
    phases[cur.phase] = {
      phase: cur.phase,
      startTick: cur.startTick,
      durationSec: cur.durationSec,
      activity: cur.activity,
      anim: cur.anim,
      line: cur.line,
      changeSay: cur.changeSay,
      changeNote: cur.changeNote,
      target: cur.target,
      startPoint,
      path,
      walkSec,
      talk: cur.talk,
    };
  }

  return {
    key,
    def,
    legacy,
    contextRev,
    seed,
    breathPhase,
    pacePxPerSec: speedPxPerSec,
    phases,
  };
}

/** Lightweight cached planner of story-routine plans (invalidated on map or flag/quest context change). */
export class TownNpcRoutineCache {
  private cachedMap: GameMap | null = null;
  private rev = -1;
  private readonly byTown = new Map<string, TownNpcRoutinePlan[]>();

  getTownPlans(
    townKey: string,
    npcs: readonly TownNpcDescriptor[],
    map: GameMap,
  ): readonly TownNpcRoutinePlan[] {
    if (this.cachedMap !== map || this.rev !== routineCtxRev) {
      this.cachedMap = map;
      this.rev = routineCtxRev;
      this.byTown.clear();
    }
    const existing = this.byTown.get(townKey);
    if (existing && existing.length === npcs.length) return existing;
    const legacyPlans = createTownNpcPlans(townKey, npcs, map);
    const plans = npcs.map((npc, i) =>
      buildRoutinePlan(townNpcSeedKey(townKey, npc, i), npc, legacyPlans[i]!, map, routineCtxRev),
    );
    this.byTown.set(townKey, plans);
    return plans;
  }
}

/**
 * Pure deterministic evaluation of one NPC's story routine at `timeSec` (sim ambient clock).
 * `dayOffset` shifts the clock exactly like `sim.dayOffset` / `dayLight`.
 */
export function evaluateTownNpcRoutine(
  plan: TownNpcRoutinePlan,
  timeSec: number,
  dayOffset = 0,
  reducedMotion = false,
): TownNpcRoutineSample {
  if (!plan.def || !plan.phases) {
    return { ...evaluateTownNpcMotion(plan.legacy, timeSec, reducedMotion), routine: false };
  }
  const safeTime = Number.isFinite(timeSec) && timeSec >= 0 ? timeSec : 0;
  const clockTick = safeTime * 25 + dayOffset;
  const phase = routinePhaseAt(clockTick);
  const ph = plan.phases[phase];
  const breathWave = reducedMotion ? 0 : Math.sin(safeTime * 2.1 + plan.breathPhase);
  const breathIdle = { breathScaleY: 1 + 0.016 * breathWave, breathScaleX: 1 - 0.006 * breathWave };
  const localDayTick = ((clockTick % DAY_TICKS) + DAY_TICKS) % DAY_TICKS;
  let elapsed = (((localDayTick - ph.startTick) % DAY_TICKS) + DAY_TICKS) % DAY_TICKS / 25;
  if (elapsed >= ph.durationSec) elapsed = Math.max(0, ph.durationSec - 0.001);

  if (elapsed < ph.walkSec && ph.path.length > 1) {
    const total = pathLengthTiles(ph.path);
    const u = ph.walkSec > 0 ? elapsed / ph.walkSec : 1;
    let dist = total * Math.min(1, Math.max(0, u));
    let a = ph.path[0]!;
    let b = ph.path[1]!;
    for (let i = 1; i < ph.path.length; i++) {
      const p0 = ph.path[i - 1]!;
      const p1 = ph.path[i]!;
      const seg = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      if (dist <= seg || i === ph.path.length - 1) {
        a = p0;
        b = p1;
        dist = seg > 0 ? Math.min(1, dist / seg) : 1;
        break;
      }
      dist -= seg;
    }
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dir16 = Math.round((Math.atan2(dy, dx) / (Math.PI * 2)) * 16 + 16) % 16;
    const facingX: 1 | -1 = Math.abs(dx) > 0.01 ? (dx >= 0 ? 1 : -1) : 1;
    const stepBobPx = reducedMotion ? 0 : -Math.abs(Math.sin(elapsed * Math.PI * 2.2)) * 2.2;
    return {
      x: a.x + dx * dist,
      y: a.y + dy * dist,
      moving: true,
      facingX,
      dir16,
      stepBobPx,
      breathScaleY: 1,
      breathScaleX: 1,
      routine: true,
      phase,
      activity: ph.activity,
      anim: 'walk',
      bubble: null,
      talkWith: null,
      change: ph.changeNote,
    };
  }

  // At the phase POI: activity pose, optional partner facing, ambient talk / post-quest bubble.
  const local = elapsed - ph.walkSec;
  let bubble: string | null = null;
  let talkWith: string | null = null;
  let dir16 = FACING_VIEWER;
  let facingX: 1 | -1 = 1;
  if (ph.talk) {
    talkWith = ph.talk.with;
    dir16 = ph.talk.dir16;
    facingX = ph.talk.facingX;
    const off = 1.0 + hashUnit(plan.seed, 7) * 1.5;
    if (local >= off && ((local - off) % 16) < 6.5) bubble = ph.talk.line;
  }
  if (!bubble && ph.changeSay) {
    const off = 2.0 + hashUnit(plan.seed, 9) * 1.5;
    if (local >= off && ((local - off) % 14) < 5.5) bubble = ph.changeSay;
  }
  return {
    x: ph.target.x,
    y: ph.target.y,
    moving: false,
    facingX,
    dir16,
    stepBobPx: 0,
    breathScaleY: breathIdle.breathScaleY,
    breathScaleX: breathIdle.breathScaleX,
    routine: true,
    phase,
    activity: ph.activity,
    anim: ph.anim,
    bubble,
    talkWith,
    change: ph.changeNote,
  };
}

const sharedRoutineCache = new TownNpcRoutineCache();

export interface TownNpcRoutineSnapshot {
  index: number;
  id: string;
  name: string;
  x: number;
  y: number;
  moving: boolean;
  phase: RoutinePhase;
  activity: string;
  anim: string;
  talkWith: string | null;
  bubble: string | null;
  change: string | null;
  routine: boolean;
}

/** Diagnostics: live positions/activities of every town NPC for the current time/flag context. */
export function townNpcRoutineSnapshot(
  townIndex: number,
  town: TownRt,
  map: GameMap,
  timeSec: number,
  dayOffset = 0,
  reducedMotion = false,
): TownNpcRoutineSnapshot[] {
  const entries = buildTownFolkEntries(town);
  const townKey = `${townIndex}:${town.def.name ?? ''}`;
  const plans = sharedRoutineCache.getTownPlans(
    townKey,
    entries.map((e) => e.descriptor),
    map,
  );
  const clockTick = timeSec * 25 + dayOffset;
  const phase = routinePhaseAt(clockTick);
  return entries.map((entry, idx) => {
    const sample = evaluateTownNpcRoutine(plans[idx]!, timeSec, dayOffset, reducedMotion);
    return {
      index: idx,
      id: entry.descriptor.id ?? '',
      name: entry.descriptor.name ?? '',
      x: Math.round(sample.x * 100) / 100,
      y: Math.round(sample.y * 100) / 100,
      moving: sample.moving,
      phase: sample.phase ?? phase,
      activity: sample.activity ?? '',
      anim: sample.anim ?? 'idle',
      talkWith: sample.talkWith ?? null,
      bubble: sample.bubble ?? null,
      change: sample.change ?? null,
      routine: sample.routine,
    };
  });
}

export const ROUTINE_NPC_COUNT = NPC_ROUTINES.length;

/**
 * Returns live tile-center coordinates `(x, y)` for a `town.def.npcs[defNpcIndex]` entry.
 * Story-routed NPCs follow their phase routine (same evaluation as the renderer); others use
 * the legacy anchored/patrol plan. `dayOffset` matches `sim.dayOffset`.
 */
export function getTownDefNpcLiveTileCenter(
  townIndex: number,
  town: TownRt,
  defNpcIndex: number,
  map: GameMap,
  timeSec: number,
  dayOffset = 0,
): NpcPoint {
  const npc = town.def.npcs?.[defNpcIndex];
  if (!npc) return { x: 0.5, y: 0.5 };
  const entries = buildTownFolkEntries(town);
  const townKey = `${townIndex}:${town.def.name ?? ''}`;
  const plans = sharedRoutineCache.getTownPlans(
    townKey,
    entries.map((e) => e.descriptor),
    map,
  );
  const plan = plans[defNpcIndex];
  if (!plan) return { x: npc.x + 0.5, y: npc.y + 0.5 };
  const sample = evaluateTownNpcRoutine(plan, timeSec, dayOffset, false);
  return { x: sample.x, y: sample.y };
}
