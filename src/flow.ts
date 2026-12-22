import { migrateFlags, raisedDeedLines, raisedDeedRecap } from './campaign-flags';
import { actOf, actProgress, completeNode, newProgress, nextSessionSeed, nodeOf, townNodeForAct, visitTown, type Campaign, type CampaignNode, type CampaignProgress } from './campaign';
import type { CarryoverState } from './carryover';
import { MERC_CAP } from './party';

/** Pure screen-flow rules of the campaign shell: what the record holds and how it changes between screens. No browser access. */
export interface HeroPick {
  cls: number; // 0 warrior, 1 mage
  female: boolean;
}

export interface LastResult {
  node: string;
  win: boolean;
  text: string;
  up: number; // soldiers standing at the end
  size: number; // soldiers at the start of the count
  gold: number;
  branch?: number;
}

export interface CampaignRecord {
  v: 1;
  progress: CampaignProgress;
  hero: HeroPick;
  carry: CarryoverState | null; // what the hero takes into the next node; null before the first mission is won
  last: LastResult | null; // shown once on the map as the result screen
  /** Persistent hero that owns this campaign record (RDY8); absent on legacy untagged records. */
  characterId?: string;
}

export const RECORD_KEY = 'campaign';

export function newRecord(c: Campaign, pick: HeroPick, difficulty: number): CampaignRecord {
  return { v: 1, progress: newProgress(c, difficulty), hero: pick, carry: null, last: null };
}

/**
 * A first record for a node opened by a bare link. A shared or hand-written
 * `?mission=..&campaign=<node>` URL can arrive without an IndexedDB record;
 * `main.ts` used to drop the campaign there, which quietly removed every road
 * and quest (the world looked fine but had no exits). A new save starts at the
 * link's node, which is the only node the player asked for.
 */
export function freshRecordAt(c: Campaign, id: string, pick: HeroPick, difficulty: number): CampaignRecord {
  const rec = newRecord(c, pick, difficulty);
  if (!rec.progress.unlocked.includes(id)) rec.progress.unlocked.push(id);
  rec.progress.node = id;
  return rec;
}

export function parseRecord(raw: unknown): CampaignRecord | null {
  const r = raw as CampaignRecord | null;
  if (!r || r.v !== 1 || !r.progress || !Array.isArray(r.progress.unlocked) || !r.hero) return null;
  const progress = migrateFlags(r.progress);
  // Heal old records: the tavern keeps one mercenary, so extras that slipped in are not carried on.
  if (r.carry && Array.isArray(r.carry.mercs) && r.carry.mercs.length > MERC_CAP) {
    return { ...r, progress, carry: { ...r.carry, mercs: r.carry.mercs.slice(0, MERC_CAP) } };
  }
  return { ...r, progress };
}

/**
 * Act I plays on ONE continuous world (`act1-world`): every node, town included, resolves there.
 * Acts II-IV play on their own stitched world (`act2-world` …), never on a per-mission map.
 * The `src/missions/*.map.json` files are authoring sources only and are not loaded at runtime.
 */
export const worldMapOf = (n: CampaignNode): string => `act${actOf(n)}-world`;

/** Tile the hero must start on for the Act I town node: inside the Thornwick region of `act1-world`. */
export const ACT1_TOWN_SPAWN = { x: 14, y: 14 } as const;

/** The page address that starts a node: the engine reads `mission` for the map and `campaign` for the node. */
export const nodeUrl = (n: CampaignNode): string => {
  const spawn =
    actOf(n) === 1 && n.kind === 'town' ? `&spawnX=${ACT1_TOWN_SPAWN.x}&spawnY=${ACT1_TOWN_SPAWN.y}` : '';
  return `./?mission=${encodeURIComponent(worldMapOf(n))}&campaign=${encodeURIComponent(n.id)}${spawn}`;
};

/** Sim class ids in URL order: 0 warrior, 1 mage, 2 archer, 3 necromancer. */
export const CLASS_KEYS = ['warrior', 'mage', 'archer', 'necromancer'] as const;
export const DIFFICULTY_KEYS = ['easy', 'medium', 'hard', 'hell'] as const;

/** The `?hero=` value: class, sex, difficulty. One place so every launch path agrees. */
export function heroParam(cls: number, female: boolean, diff: number): string {
  const c = CLASS_KEYS[cls] ?? 'warrior';
  const d = DIFFICULTY_KEYS[diff] ?? 'medium';
  return `${c},${female ? 'f' : 'm'},${d}`;
}

/**
 * Direct launch URL for resuming a campaign without passing through a disconnected node-grid screen.
 * For Act I, always launches into the continuous `act1-world` (spawning at Thornwick if the record is in town).
 */
export function resumeCampaignUrl(c: Campaign, rec: CampaignRecord): string {
  const current = nodeOf(c, rec.progress.node);
  // `resume=1` marks a continuation entry: main.ts skips the mission briefing /
  // arrival scene there, so Continue lands straight in the world (A1FIX finding 3).
  // The intro still plays on a fresh campaign start, which never uses this URL.
  if (actOf(current) === 1) {
    if (current.kind === 'town') {
      const activeMission =
        c.nodes.find((n) => actOf(n) === 1 && n.kind === 'mission' && rec.progress.unlocked.includes(n.id) && !rec.progress.completed.includes(n.id)) ??
        nodeOf(c, c.start);
      return `${nodeUrl(activeMission)}&spawnX=${ACT1_TOWN_SPAWN.x}&spawnY=${ACT1_TOWN_SPAWN.y}&resume=1`;
    }
    return `${nodeUrl(current)}&resume=1`;
  }
  return `${nodeUrl(current)}&resume=1`;
}

/**
 * The act tab the hub opens on. A finished act hands the view to the next one as soon as its
 * successor is unlocked, so clearing Act I shows Act II without a manual tab press.
 */
export function hubActForRecord(c: Campaign, rec: CampaignRecord | null): 1 | 2 | 3 | 4 {
  if (!rec) return 1;
  let act = actOf(nodeOf(c, rec.progress.node));
  for (;;) {
    const { done, total } = actProgress(c, rec.progress, act);
    if (act === 4 || total === 0 || done < total) return act;
    const next = (act + 1) as 1 | 2 | 3 | 4;
    if (!c.nodes.some((n) => actOf(n) === next && rec.progress.unlocked.includes(n.id))) return act;
    act = next;
  }
}

/** A node can be entered when it is unlocked and its map ships with the game. */
export function canEnter(rec: CampaignRecord, id: string, maps: ReadonlySet<string>, c: Campaign): boolean {
  return rec.progress.unlocked.includes(id) && maps.has(nodeOf(c, id).map);
}

/** A mission ended. A win opens what it unlocks and keeps the hero's new state; a loss keeps the old state, so the player retries. */
export function afterMission(c: Campaign, rec: CampaignRecord, id: string, win: boolean, carry: CarryoverState | null, last: Omit<LastResult, 'node' | 'win'>): CampaignRecord {
  const result: LastResult = { node: id, win, ...last };
  if (!win) return { ...rec, last: result };
  let progress = completeNode(c, rec.progress, id, last.branch);
  if (id === 'm01-blood-at-the-ford' || id === 'town-thornwick') {
    progress = { ...progress, purseClaimed: true };
  }
  // A flag raised by this win gets a visible deed line on the result screen, once.
  const deeds = raisedDeedLines(rec.progress, progress);
  if (deeds.length > 0) result.text = result.text ? `${result.text}\n\n${deeds.join('\n')}` : deeds.join('\n');
  // The final ending lists every choice still standing in the ledger, without repeating this win's deeds.
  if (id === 'm45-crown-of-order' || id === 'm46-ember-reckoning') {
    const recap = raisedDeedRecap(progress).filter((line) => !(result.text ?? '').includes(line));
    if (recap.length > 0) {
      const header = 'The ledger remembers every choice:';
      result.text = result.text ? `${result.text}\n\n${header}\n${recap.join('\n')}` : `${header}\n${recap.join('\n')}`;
    }
  }
  return { ...rec, progress, carry: carry ? { ...carry, progress } : rec.carry, last: result };
}

/** Leaving a town: count the visit and keep what was bought, learned or hired. */
export function afterTown(c: Campaign, rec: CampaignRecord, id: string, carry: CarryoverState | null): CampaignRecord {
  nodeOf(c, id);
  let progress = visitTown(rec.progress, id);
  if (id === 'town-thornwick') progress = { ...progress, purseClaimed: true };
  return { ...rec, progress, carry: carry ? { ...carry, progress } : rec.carry, last: null };
}

export const nextDifficultyAfterVictory = (diff: number): number => Math.max(0, Math.min(3, Math.floor(diff) + 1));

/** Reset map progression into a New Game+ cycle at `nextDiff` while preserving the hero's level, stats, spells, items, and gold. */
export function startNewGamePlusRecord(c: Campaign, rec: CampaignRecord, nextDiff: number): CampaignRecord {
  const clampedDiff = Math.max(0, Math.min(3, nextDiff));
  const nextNgTier = Math.min(2, (rec.progress.ngPlusTier ?? 0) + 1);
  const baseProgress: CampaignProgress = {
    ...newProgress(c, clampedDiff),
    ngPlusTier: nextNgTier,
    purseClaimed: rec.progress.purseClaimed,
  };
  const carry = rec.carry
    ? {
        ...structuredClone(rec.carry),
        hero: { ...rec.carry.hero, diff: clampedDiff },
        progress: baseProgress,
      }
    : null;
  return {
    v: 1,
    progress: baseProgress,
    hero: { ...rec.hero },
    carry,
    last: null,
  };
}

/** The result screen has been shown. */
export const clearLast = (rec: CampaignRecord): CampaignRecord => ({ ...rec, last: null });

/**
 * The node whose victory produced this result screen. `last.node` is the campaign id the page was
 * launched with (usually `m01` on the continuous Act I world), not the node just completed, so the
 * record's completed list is authoritative. A defeat has no completed entry and keeps `last.node`.
 */
export function completedNodeForResult(rec: CampaignRecord | null, last: LastResult): string {
  if (last.win && rec && rec.progress.completed.length > 0) {
    return rec.progress.completed[rec.progress.completed.length - 1];
  }
  return last.node;
}

/**
 * D2R Save and Exit:
 * Saves the hero's progress (XP, attributes, inventory, eq, gold, spells, mercs)
 * Moves current node to the Town Hub of the current Act.
 * Rotates the session seed for the next adventure session.
 * Fully restores hero and merc HP/mana for a fresh respawn in town.
 */
export function saveAndExitRecord(c: Campaign, rec: CampaignRecord, carry: CarryoverState | null): CampaignRecord {
  const currentNode = nodeOf(c, rec.progress.node);
  const currentAct = actOf(currentNode);
  const townNode = townNodeForAct(c, currentAct);

  // Rotate session seed for fresh dynamic respawns next time hero steps into wilderness
  const newSeed = nextSessionSeed(rec.progress.sessionSeed ?? 1234567, rec.progress.townVisits + 1);

  // Ensure town node is unlocked
  const unlocked = rec.progress.unlocked.includes(townNode.id)
    ? rec.progress.unlocked
    : [...rec.progress.unlocked, townNode.id];

  // Update waypoints list to include town
  const waypoints = rec.progress.waypoints ? [...rec.progress.waypoints] : [];
  if (!waypoints.includes(townNode.id)) {
    waypoints.push(townNode.id);
  }

  const progress: CampaignProgress = {
    ...rec.progress,
    unlocked,
    node: townNode.id,
    townVisits: rec.progress.townVisits + (currentNode.kind === 'town' ? 0 : 1),
    sessionSeed: newSeed,
    waypoints,
  };

  let cleanCarry = carry ? structuredClone(carry) : (rec.carry ? structuredClone(rec.carry) : null);
  if (cleanCarry) {
    cleanCarry.progress = progress;
    // Restore living mercs to 100% HP for town spawn
    if (cleanCarry.mercs) {
      cleanCarry.mercs.forEach((m) => {
        m.hpPct = 100;
      });
    }
  }

  return {
    ...rec,
    progress,
    carry: cleanCarry,
    last: null, // No defeat/victory screen on save and exit
  };
}

