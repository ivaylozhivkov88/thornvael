export declare const KEYS: readonly string[];
export declare function healingStockPlan(count: number, gold: number, price: number): number;
export declare function survivalStatOrder(cls: number, count: number): number[];
export declare const ATTACK_RANGE: number;

export interface BotSnapshot {
  hero: {
    x: number;
    y: number;
    hp: number;
    maxHp: number;
    potions: number;
    [key: string]: unknown;
  } | null;
  enemies?: Array<{
    x: number;
    y: number;
    hp: number;
    family: string;
    dist: number;
  }>;
  prompt?: { open: boolean; title?: string };
  objective?: {
    x: number;
    y: number;
    label?: string;
    interact?: boolean;
  } | null;
  scene?: string;
  [key: string]: unknown;
}

export interface Zone {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  doors?: Array<{ to: string; x: number; y: number }>;
  [key: string]: unknown;
}

export interface Point {
  x: number;
  y: number;
  label?: string;
  priority?: boolean;
}

export type BotKeys = Record<
  "up" | "down" | "left" | "right" | "attack" | "interact",
  boolean
>;

export declare function emptyKeys(): BotKeys;

export declare function zoneIndex(
  zones: Zone[] | Map<string, Zone>,
): Map<string, Zone>;

export declare function resolveZone(
  zones: Zone[] | Map<string, Zone>,
  point: { x: number; y: number } | null | undefined,
  reportedId?: string | null,
  previousId?: string | null,
  tolerance?: number,
  arrival?: { x: number; y: number } | null,
): string | null;
export declare function gateApproach(goal: { x: number; y: number }, attempt?: number): { x: number; y: number };
export declare function exitRearmStep(
  zones: Zone[] | Map<string, Zone>,
  hero: { x: number; y: number } | null,
  state?: { armed: boolean; origin: { x: number; y: number } | null } | null,
  attempt?: number,
): { x: number; y: number } | null;
export declare function exitRearmKeys(
  hero: { x: number; y: number } | null,
  step: { x: number; y: number } | null,
): BotKeys;

export declare function zoneRoute(
  zones: Zone[] | Map<string, Zone>,
  fromId: string | null,
  toId: string | null,
): string[] | null;

export declare function routeLegs(
  zones: Zone[] | Map<string, Zone>,
  route: string[] | null,
): Point[];
export declare function zoneTag(zoneId: string | null | undefined): string | null;

export declare function zoneAt(
  zones: Zone[] | Map<string, Zone>,
  point: { x: number; y: number } | null | undefined,
): Zone | null;

/** Authored hostile units per zone that belong to the zone's own `group`. */
export declare function authoredGarrisonByZone(
  units: Array<{ x: number; y: number; team?: number; group?: number }>,
  zones: Zone[] | Map<string, Zone>,
): Map<string, number>;

export interface ZoneTargetNeed {
  family: string;
  remaining: number;
  questId?: string;
}

export interface ZoneTarget {
  zoneId: string;
  route: string[] | null;
  kind: "quest" | "campaign" | "respawn";
  why: string;
}

export declare function nextZoneTarget(input: {
  zones: Zone[] | Map<string, Zone>;
  fromId: string | null;
  cleared?: Iterable<string>;
  garrisonByZone?: Map<string, number> | Record<string, number>;
  slainByZone?: Record<string, number>;
  familyByZone?:
    | Map<string, Map<string, number>>
    | Record<string, Record<string, number>>;
  slainByFamily?: Record<string, Record<string, number>>;
  needs?: ZoneTargetNeed[];
  maxQuestHops?: number;
}): ZoneTarget | null;

export declare function travelStalled(input: {
  travelMs: number;
  limitMs?: number;
  kills?: number;
  killsAtStart?: number;
}): boolean;

export declare function questKillWants(quest: QuestDef): Map<string, number>;

export declare function questKillNeeds(input: {
  quests: QuestDef[];
  accepted: Record<string, boolean> | Set<string>;
  completed?: string[];
  blocked?: string[];
  kills?: Record<string, number>;
}): ZoneTargetNeed[];

export declare function trimLegs(
  legs: Point[] | null,
  hero: { x: number; y: number } | null,
  arrive?: number,
): Point[];

export declare function shouldPath(
  objective: Point | null,
  hero: { x: number; y: number } | null,
  arrive?: number,
): boolean;

export declare function sweepPoints(
  zone: Zone | null,
  step?: number,
  offset?: number,
): Point[];

/** One live pack, folded from the probe units that share a `group`/`pack`. */
export interface PackCentroid {
  x: number;
  y: number;
  group: unknown;
  count: number;
}

export declare function packCentroids(
  units:
    | Array<{
        x: number;
        y: number;
        hp?: number;
        group?: unknown;
        pack?: unknown;
      }>
    | null,
): PackCentroid[];

export declare function zoneSweep(
  zone: Zone | null,
  anchors?: Array<{ x: number; y: number }>,
  step?: number,
  livePacks?: Array<{ x: number; y: number; count?: number }>,
  offset?: number,
): Point[];

export declare function nextSweepPoint(
  points: Point[] | null,
  hero: { x: number; y: number } | null,
  visited?: Set<string>,
): Point | null;

export interface QuestDef {
  id: string;
  giver: string;
  unlocks_after?: string;
  /** Kills per family banked since this quest was accepted (run 6, D2). */
  killsSince?: Record<string, number>;
  objective?: { type: string; target?: string; count?: number };
  steps?: Array<{
    id?: string;
    kind?: string;
    target?: string;
    count?: number;
    trigger?: { type?: string; ref?: string; count?: number };
  }>;
}

export interface QuestJob extends Point {
  questId: string;
  npcId: string;
  name: string;
  kind: "accept" | "turnin";
}

export declare function questPlan(input: {
  quests: QuestDef[];
  npcs: Record<string, { x: number; y: number; name?: string }>;
  accepted: Record<string, boolean>;
  completed: string[];
  kills: Record<string, number>;
  unlocked: string[] | Set<string>;
}): QuestJob[];

export declare function decide(
  snap: BotSnapshot,
  ctx?: {
    objective?: Point | null;
    retreatTo?: Point | null;
    retreat?: boolean;
    /** Town and other friendly ground: critical health is not a reason to flee. */
    safe?: boolean;
    /** Class skills (hotkey order) and known spells, when the build exposes them. */
    skills?: Array<{
      index: number;
      id: string;
      ready?: boolean;
      range?: number;
      cost?: number;
      kind?: "damage" | "defence" | "escape" | "self";
    }>;
    spells?: Array<{
      id: number;
      name: string;
      cost: number;
      reach: number;
      tk: number;
      heal?: boolean;
    }>;
    manaReserve?: number;
  },
): {
  keys: BotKeys;
  drink: boolean;
  reason: string;
  distance: number | null;
  retreat: boolean;
  skill: { index: number; id: string; why: string } | null;
  spell: { id: number; name: string; why: string } | null;
};

export declare function chooseSkill(input: {
  hero: { x: number; y: number; hp: number; maxHp: number; mana: number } | null;
  enemies?: Array<{ x: number; y: number; hp: number; dist?: number }>;
  skills?: Array<{
    index: number;
    id: string;
    ready?: boolean;
    range?: number;
    cost?: number;
    kind?: "damage" | "defence" | "escape" | "self";
  }>;
}): { index: number; id: string; why: string } | null;

export declare function chooseSpell(input: {
  hero: { x: number; y: number; hp: number; maxHp: number; mana: number } | null;
  enemies?: Array<{
    x: number;
    y: number;
    hp: number;
    dist?: number;
    elite?: boolean;
  }>;
  spells?: Array<{
    id: number;
    name: string;
    cost: number;
    reach: number;
    tk: number;
    heal?: boolean;
  }>;
  manaReserve?: number;
}): { id: number; name: string; why: string } | null;

export declare function chooseMercHire(input: {
  gold: number;
  mercs?: Array<{
    index: number;
    price: number;
    name?: string;
    hired?: boolean;
  }>;
  activeMerc?: boolean;
  reserveGold?: number;
  maxMercs?: number;
}): { index: number; price: number; name: string; why: string } | null;

export declare function chooseSale(input: {
  items?: Array<{
    slot: number;
    id: number;
    name?: string;
    price?: number;
    keep?: boolean;
  }>;
}): { slots: number[]; total: number; why: string } | null;

export declare function choosePurchase(input: {
  gold: number;
  needs?: { heal?: number; mana?: number };
  offers?: Array<{
    slot: number;
    name: string;
    price: number;
    kind?: string;
  }>;
  reserveGold?: number;
}): { slots: number[]; total: number; why: string } | null;

export declare const MERC_RESERVE_GOLD: number;

export declare function stallReport(input: {
  stalledMs: number;
  limitMs?: number;
  zone?: string;
  target?: string;
}): { kind: string; detail: string; value: number; zone?: string } | null;

export declare function navFailure(input: {
  tries: number;
  limit?: number;
  target?: string;
  zone?: string;
}): { kind: string; detail: string; value: number; zone?: string } | null;

export declare const TOWN_PANEL_CLOSE_POLLS: number;
export declare const TOWN_PANEL_CLOSE_INTERVAL_MS: number;

export declare function townPanelClosed(
  snapshot: { scene?: string; prompt?: { open?: boolean; title?: string } } | null | undefined,
): boolean;

export declare function closeTownPanel(deps: {
  readSnapshot: () => Promise<{ scene?: string; prompt?: { open?: boolean; title?: string } } | null>;
  clickExit?: () => Promise<unknown>;
  pressEscape?: () => Promise<unknown>;
  emit?: (kind: string, fields?: Record<string, unknown>) => Promise<unknown>;
  log?: (line: string) => void;
  purpose?: string;
  polls?: number;
  intervalMs?: number;
  sleep?: (ms: number) => Promise<unknown>;
}): Promise<boolean>;

