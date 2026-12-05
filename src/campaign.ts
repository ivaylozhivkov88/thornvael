import type { Builds } from './townbuild';
import type { StoryFlags } from './story-complete';
import { DEFAULT_STORY_FLAGS } from './story-complete';

/** Campaign data and progress: which nodes exist, which are open, which are done. Pure data, no browser access. */

export interface CampaignNode {
  id: string;
  act?: 1 | 2 | 3 | 4;
  kind: 'mission' | 'town';
  map: string; // key in BUILT_IN (mission.ts)
  title: string;
  pos: [number, number]; // position on the global map, percent
  unlocksOnVictory: string[];
  briefing: string;
  tiers?: [number, number]; // optional town shop/quest item tier range
  result?: { win: string; lose: string };
}

export const actOf = (n: CampaignNode): 1 | 2 | 3 | 4 => n.act ?? 1;

export interface Campaign {
  version: number;
  chapter: string;
  start: string;
  nodes: CampaignNode[];
}

export const DIFFICULTY_NAMES = ['easy', 'normal', 'hard', 'hell'] as const;
export type DifficultyName = (typeof DIFFICULTY_NAMES)[number];

export interface TownPortalRecord {
  zoneNodeId: string;
  map: string;
  x: number;
  y: number;
}

export interface CampaignProgress {
  difficulty: number; // index into DIFFICULTY_NAMES, same as the hero's `diff` (0 easy, 1 medium, 2 hard/nightmare, 3 hell)
  unlocked: string[];
  completed: string[];
  node: string; // the node the player stands on
  townVisits: number;
  purseClaimed?: boolean; // Thornwick opening purse paid out once across Act I / Thornwick
  ngPlusTier?: number; // New Game+ tier active for this run (0 = standard, 1 = Nightmare, 2 = Hell)
  builds?: Builds; // town buildings raised so far (src/townbuild.ts); absent in older records
  waypoints?: string[]; // list of unlocked Waypoint node IDs (always includes towns of unlocked acts)
  sessionSeed?: number; // current session seed; rotates on every Save & Exit!
  townPortal?: TownPortalRecord | null;
  storyFlags?: StoryFlags;
  flags?: Record<string, boolean | string | number>; // campaign flag registry (src/campaign-flags.ts), readable in every act
  flagsV?: number;
  quests?: unknown; // stepped quest save (src/sidequests.ts); a new visit to a map restores it
}

export function parseCampaign(raw: unknown): Campaign {
  const c = raw as Campaign;
  if (!c || !Array.isArray(c.nodes) || typeof c.start !== 'string') throw new Error('campaign.json is damaged.');
  const ids = new Set(c.nodes.map((n) => n.id));
  if (ids.size !== c.nodes.length) throw new Error('campaign.json has a repeated node id.');
  if (!ids.has(c.start)) throw new Error('campaign.json start node is missing.');
  for (const n of c.nodes) for (const u of n.unlocksOnVictory) if (!ids.has(u)) throw new Error(`campaign.json: ${n.id} unlocks unknown node ${u}.`);
  return c;
}

export function newProgress(c: Campaign, difficulty: number): CampaignProgress {
  return {
    difficulty,
    unlocked: [c.start],
    completed: [],
    node: c.start,
    townVisits: 0,
    waypoints: [townHubForAct(1)],
    sessionSeed: 1234567,
    townPortal: null,
    storyFlags: { ...DEFAULT_STORY_FLAGS },
    flags: {},
    flagsV: 1,
  };
}

export const nodeOf = (c: Campaign, id: string): CampaignNode => {
  const n = c.nodes.find((x) => x.id === id);
  if (!n) throw new Error(`Unknown campaign node "${id}".`);
  return n;
};

/** Raised on the progress record once every Act I mission node is complete. */
export const ACT1_CLEARED_FLAG = 'act1-cleared';

/** The mission nodes of one act (towns are hubs, not zones to clear). */
export function actMissionNodes(c: Campaign, act: 1 | 2 | 3 | 4): CampaignNode[] {
  return c.nodes.filter((n) => actOf(n) === act && n.kind === 'mission');
}

/** How many mission nodes of an act are complete, e.g. Act I `1 / 11`, `5 / 11`, `11 / 11`. */
export function actProgress(c: Campaign, p: CampaignProgress, act: 1 | 2 | 3 | 4 = 1): { done: number; total: number } {
  const nodes = actMissionNodes(c, act);
  return { done: nodes.filter((n) => p.completed.includes(n.id)).length, total: nodes.length };
}

/**
 * A connected-world zone id (`m05`, `m01-outskirts`, ...) names the mission node it belongs to.
 * The world map reuses the campaign tag, so the mapping is data-driven and needs no extra field.
 */
export function nodeForZone(c: Campaign, zoneId: string): CampaignNode | null {
  const tag = /^(m\d{2})/.exec(zoneId)?.[1];
  if (!tag) return null;
  return c.nodes.find((n) => n.kind === 'mission' && n.id.startsWith(`${tag}-`)) ?? null;
}

export const isOpen = (p: CampaignProgress, id: string): boolean => p.unlocked.includes(id);

/**
 * The campaign node a mission victory belongs to. Acts I–IV are single continuous worlds, so the page
 * keeps the node it was launched with (usually m01) while the hero walks across every zone; the zone
 * the hero stands in names the real node. A zone that is not open yet (walked into out of order) is
 * ignored so the victory falls back to the launch node instead of throwing.
 */
export function resolvedMissionNode(
  c: Campaign,
  p: CampaignProgress,
  zoneId: string | null | undefined,
  fallbackId: string,
): string {
  const zoneNode = zoneId ? nodeForZone(c, zoneId) : null;
  if (zoneNode && isOpen(p, zoneNode.id)) return zoneNode.id;
  try {
    nodeOf(c, fallbackId);
    return fallbackId;
  } catch {
    return zoneNode?.id ?? fallbackId;
  }
}

/** A won mission: mark it done and open what it unlocks. Returns a new progress object. */
export function completeNode(c: Campaign, p: CampaignProgress, id: string, branch?: number): CampaignProgress {
  const n = nodeOf(c, id);
  if (!isOpen(p, id)) throw new Error(`Node ${id} is not unlocked.`);
  const unlocked = [...p.unlocked];
  const next =
    id === 'm44-threshold-choice' && branch === 1
      ? n.unlocksOnVictory.filter((u) => u === 'm45-crown-of-order')
      : id === 'm44-threshold-choice' && branch === 2
        ? n.unlocksOnVictory.filter((u) => u === 'm46-ember-reckoning')
        : n.unlocksOnVictory;
  for (const u of next) if (!unlocked.includes(u)) unlocked.push(u);
  const completed = p.completed.includes(id) ? p.completed : [...p.completed, id];
  const storyFlags = p.storyFlags ? { ...p.storyFlags } : { ...DEFAULT_STORY_FLAGS };
  if (id === 'm44-threshold-choice') {
    if (branch === 1) storyFlags.chosenBranch = 'order';
    else if (branch === 2) storyFlags.chosenBranch = 'ember';
  } else if (id === 'm02-whispers-in-the-fen') {
    storyFlags.canceledTobinsLien = true;
  } else if (id === 'm03-nightfall-at-ravenwatch') {
    storyFlags.sparedRavenwatchTraitor = true;
  } else if (id === 'm11-ashbrook-retreat') {
    storyFlags.returnedVelenMedallion = true;
  } else if (id === 'm10-undervault-links') {
    storyFlags.hasMorvessaRing = true;
    storyFlags.donatedGalleryFourSilver = true;
  } else if (id === 'm16-wardstone-rupture') {
    storyFlags.cleansedQuartzWardstones = true;
  } else if (id === 'm20-deep-quarry') {
    storyFlags.evacuatedQuarryMiners = true;
  } else if (id === 'm28-sunken-citadel') {
    storyFlags.rescuedTidalShipwrights = true;
  } else if (id === 'm35-burning-harbor') {
    storyFlags.allEvacuationShipsSailed = true;
  }
  const flags: Record<string, boolean | string | number> = { ...(p.flags ?? {}) };
  for (const [k, v] of Object.entries(storyFlags)) if (v) flags[k] = v as boolean | string;
  // Act I is cleared only when all 11 zones are done; re-completing a node keeps the flag set.
  const act1 = actMissionNodes(c, 1);
  if (act1.length > 0 && act1.every((n) => completed.includes(n.id))) flags[ACT1_CLEARED_FLAG] = true;
  return { ...p, unlocked, completed, node: id, storyFlags, flags, flagsV: 1 };
}

/**
 * Marks every zone that the player has fully cleared as complete. Nodes still locked by the campaign
 * chain are skipped (and picked up by a later call), so clearing a zone out of order never throws.
 */
export function completeClearedZones(
  c: Campaign,
  p: CampaignProgress,
  clearedNodeIds: readonly string[],
): { progress: CampaignProgress; changed: boolean } {
  let progress = p;
  let changed = false;
  for (const id of clearedNodeIds) {
    if (progress.completed.includes(id) || !isOpen(progress, id)) continue;
    progress = completeNode(c, progress, id);
    changed = true;
  }
  return { progress, changed };
}

/** Leaving a town: counts the visit (the shop and tavern refresh from this number). */
export function visitTown(p: CampaignProgress, id: string): CampaignProgress {
  return { ...p, node: id, townVisits: p.townVisits + 1 };
}

/** Seed for shop stock and tavern quests on this visit: the same visit number always gives the same stock. */
export const townSeed = (base: number, visits: number): number => (Math.imul(base ^ 0x9e3779b9, 31) + Math.imul(visits + 1, 0x85ebca6b)) >>> 0;

/** Return the canonical Regional Town Hub node ID for each Act. */
export function townHubForAct(act: 1 | 2 | 3 | 4): string {
  switch (act) {
    case 1:
      return 'town-thornwick';
    case 2:
      return 'town-redmarsh';
    case 3:
      return 'town-oakhaven';
    case 4:
      return 'town-ironcamp';
  }
}

/** Find the Town Hub node for the given Act in a campaign. */
export function findTownNodeForAct(c: Campaign, act: 1 | 2 | 3 | 4): CampaignNode {
  const town = c.nodes.find((n) => actOf(n) === act && n.kind === 'town');
  if (town) return town;
  const fallbackId = townHubForAct(act);
  return nodeOf(c, fallbackId);
}

export const townNodeForAct = findTownNodeForAct;

/** Generate a new deterministic session seed upon Save and Exit. */
export function nextSessionSeed(seed = 1234567, salt = 1): number {
  let s = (seed ^ Math.imul(salt, 0x85ebca6b)) >>> 0;
  s = (s + 0x6d2b79f5) >>> 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) || 1;
}

