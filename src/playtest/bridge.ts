/**
 * Read/act bridge for a scripted playtest player (opt-in with `?playtest=1`).
 *
 * The game normally exposes nothing on `window`. This module adds two small,
 * read-only helpers to `window.__playtest` so a driver can play honestly:
 * `snapshot()` describes the hero, zone and nearby foes; `act(keys)` presses the
 * same control bits the keyboard writes. There are deliberately no setters for
 * hp/xp/gold — the driver has to play the real game.
 */

import { telemetry } from "./telemetry";

export interface SnapshotHero {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  mana: number;
  level: number;
  xp: number;
  gold: number;
  potions: number;
  /** Optional extras a newer build may expose; the bot degrades without them. */
  manaMax?: number;
  manaPotions?: number;
  /** Class index (0 warrior, 1 mage, 2 archer, 3 necromancer). */
  cls?: number;
  /** Unspent attribute and class-skill points. */
  statPoints?: number;
  skillPoints?: number;
  /** Worn gear in slot order, with the same score the shelf uses. */
  equipped?: EquippedItem[];
  /** Class skill tree, when the build exposes it. */
  classSkills?: {
    availablePoints: number;
    options: ClassSkillOption[];
  };
  /** Skills in hotkey order, with cooldown/mana state. */
  skills?: SkillState[];
  /** Spell ids the hero knows, with the data needed to choose one. */
  knownSpells?: SpellState[];
}

/** One worn piece (slot 0..7 as in `SLOT_NAMES`). */
export interface EquippedItem {
  slot: number;
  id: number;
  name?: string;
  score: number;
}

/** One class-tree node as the driver sees it. */
export interface ClassSkillOption {
  id: string;
  name?: string;
  rank: number;
  maxRank: number;
  canRank: boolean;
  tier?: number;
}

/** One class skill as the driver sees it (`index` is the game's slot). */
export interface SkillState {
  index: number;
  id: string;
  name?: string;
  ready?: boolean;
  range?: number;
  cost?: number;
  kind?: "damage" | "defence" | "escape" | "self";
}

/** One known spell, enough to decide reach/cost/targeting. */
export interface SpellState {
  id: number;
  name: string;
  cost: number;
  reach: number;
  /** `Tk` targeting kind: 0 foe, 1 ally, 2 ground, 3 multi, 4 self, 5 corpse. */
  tk: number;
  heal?: boolean;
  /** Current rank and whether another rank can be bought. */
  rank?: number;
  maxRank?: number;
  canRank?: boolean;
}

/** A mercenary on the tavern board. */
export interface MercOffer {
  index: number;
  price: number;
  name?: string;
  hired?: boolean;
}

/** One inventory stack the shop screen could sell. */
export interface InventoryEntry {
  slot: number;
  id: number;
  name?: string;
  price?: number;
  keep?: boolean;
}

/** One shelf slot the shop screen could buy. */
export interface ShopShelfEntry {
  slot: number;
  id: number;
  name?: string;
  price: number;
  kind?: "heal" | "mana" | "gear";
  /** Equipment slot (0..7) for gear; absent for consumables. */
  eqSlot?: number;
  /** `itemScore` of the item definition (the same scale as `equipped`). */
  score?: number;
}

export interface SnapshotEnemy {
  x: number;
  y: number;
  hp: number;
  family: string;
  dist: number;
  /** Rolled class, when the build reports it (champions/elites never gate a zone clear). */
  rank?: "normal" | "champion" | "elite" | "superUnique" | "boss";
  tier?: number;
}

/** One authored zone objective as the driver sees it. */
export interface SnapshotObjective {
  zone: string;
  kind: "fetch" | "take" | "su" | "boss";
  label: string;
  /** Quest item id (fetch/take). */
  item?: number;
  /** Whether the hero already carries the quest item. */
  itemHeld?: boolean;
  /** Where the fetch item lies, in tiles. */
  x?: number;
  y?: number;
  /** Marked unit index (take/su/boss) and its live position/state. */
  unit?: number;
  unitX?: number;
  unitY?: number;
  unitAlive?: boolean;
  /** Live HP and phase state of the marked unit (diagnostics). */
  unitHp?: number;
  unitHidden?: boolean;
  /** Super-Unique id for an `su` objective. */
  su?: string;
}

export interface SnapshotPrompt {
  open: boolean;
  title?: string;
}

export interface PlaytestSnapshot {
  /** Read-only road transition state for diagnosing missed exits. */
  exitState?: { armed: boolean; origin: { x: number; y: number } | null };
  hero: SnapshotHero | null;
  zone: { id: string; name: string } | null;
  scene: string;
  enemies: SnapshotEnemy[];
  prompt: SnapshotPrompt;
  /** Town offers/inventory, when the build exposes them. */
  mercs?: MercOffer[];
  inventory?: InventoryEntry[];
  shop?: ShopShelfEntry[];
  /** True when an active mercenary already fills the party's one slot. */
  activeMerc?: boolean;
  /** Item bags lying near the hero (read-only, so a driver can walk over them). */
  loot?: LootNear[];
  /** Authored objectives, so the driver knows what actually clears a zone. */
  objectives?: SnapshotObjective[];
}

export interface RawSnapshot {
  exitState?: { armed: boolean; origin: { x: number; y: number } | null };
  hero: SnapshotHero | null;
  zone: { id: string; name: string } | null;
  scene: string;
  enemies: Array<{
    x: number;
    y: number;
    hp: number;
    family: string;
    rank?: "normal" | "champion" | "elite" | "superUnique" | "boss";
    tier?: number;
  }>;
  prompt: SnapshotPrompt;
  mercs?: MercOffer[];
  inventory?: InventoryEntry[];
  shop?: ShopShelfEntry[];
  activeMerc?: boolean;
  loot?: LootNear[];
  objectives?: SnapshotObjective[];
}

/** One dropped item bag within reach of the hero, in tiles. */
export interface LootNear {
  x: number;
  y: number;
  dist: number;
}

export interface BotInput {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
  attack: boolean;
  interact: boolean;
}

export const BOT_KEYS = [
  "up",
  "down",
  "left",
  "right",
  "attack",
  "interact",
] as const;
export const MAX_SNAPSHOT_ENEMIES = 12;
export const SNAPSHOT_RADIUS = 20;

/** The live input bits a driver writes. Shared with the game loop. */
export const botInput: BotInput = {
  up: false,
  down: false,
  left: false,
  right: false,
  attack: false,
  interact: false,
};

export function clearBotInput(target: BotInput = botInput): void {
  for (const key of BOT_KEYS) target[key] = false;
}

/**
 * Merge the given bits into `target`. An empty/undefined call clears every bit
 * (`act({})` is the documented way to let go of the controls). Only known keys
 * are read; anything else is ignored.
 */
export function applyAct(
  keys: Partial<BotInput> | undefined,
  target: BotInput = botInput,
  enabled = true,
): void {
  if (!enabled) return;
  if (!keys) {
    clearBotInput(target);
    return;
  }
  let any = false;
  for (const key of BOT_KEYS) {
    if (keys[key] !== undefined) any = true;
  }
  if (!any) {
    clearBotInput(target);
    return;
  }
  for (const key of BOT_KEYS) {
    const value = keys[key];
    if (value === undefined) continue;
    target[key] = Boolean(value);
  }
}

/** Nearest foes within the radius, capped, with distance measured in tiles. */
export function buildSnapshot(
  raw: RawSnapshot,
  limit = MAX_SNAPSHOT_ENEMIES,
  radius = SNAPSHOT_RADIUS,
): PlaytestSnapshot {
  const hero = raw.hero;
  const enemies: SnapshotEnemy[] = [];
  if (hero) {
    for (const foe of raw.enemies) {
      const dist = Math.hypot(foe.x - hero.x, foe.y - hero.y);
      if (dist > radius) continue;
      enemies.push({
        x: round1(foe.x),
        y: round1(foe.y),
        hp: Math.max(0, Math.round(foe.hp)),
        family: foe.family,
        dist: round1(dist),
        ...(foe.rank ? { rank: foe.rank } : {}),
        ...(foe.tier ? { tier: foe.tier } : {}),
      });
    }
    enemies.sort((a, b) => a.dist - b.dist);
  }
  return {
    hero: hero ? { ...hero } : null,
    zone: raw.zone ? { ...raw.zone } : null,
    ...(raw.exitState ? { exitState: { ...raw.exitState, origin: raw.exitState.origin ? { ...raw.exitState.origin } : null } } : {}),
    scene: raw.scene,
    enemies: enemies.slice(0, Math.max(0, limit)),
    prompt:
      raw.prompt.title === undefined
        ? { open: raw.prompt.open }
        : { ...raw.prompt },
    ...(raw.mercs ? { mercs: raw.mercs.map((m) => ({ ...m })) } : {}),
    ...(raw.inventory
      ? { inventory: raw.inventory.map((i) => ({ ...i })) }
      : {}),
    ...(raw.shop ? { shop: raw.shop.map((s) => ({ ...s })) } : {}),
    ...(raw.activeMerc !== undefined ? { activeMerc: raw.activeMerc } : {}),
    ...(raw.loot ? { loot: raw.loot.map((l) => ({ ...l })) } : {}),
    ...(raw.objectives
      ? { objectives: raw.objectives.map((o) => ({ ...o })) }
      : {}),
  };
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * One live unit as the diagnostic probe sees it. Unlike `enemies`, hidden
 * (dormant / phased-out) units are included so a driver can tell "there is a
 * foe here that the game has not shown yet" apart from "the zone is empty".
 */
export interface PlaytestProbeUnit {
  x: number;
  y: number;
  hp: number;
  hidden: boolean;
  group: number;
  dist: number;
}

/**
 * A zone's whole garrison, not just what a radius around the hero can see. The
 * driver uses `living` instead of a proximity filter so a far pack does not
 * read as a cleared zone (run 6, D8).
 */
export interface PlaytestZonePopulation {
  /** Living hostiles inside the zone (or of the zone's group). */
  living: number;
  /** Living hostiles still dormant/phased out. */
  hidden: number;
  /** Authored units in the zone, dead or alive (0 when only a group was given). */
  total: number;
}

export interface ActionOutcome {
  ok: boolean;
  /** Machine-readable refusal (`mana`, `cooldown`, `gold`, `busy`, ...). */
  reason?: string;
  /** Gold the action actually moved, for telemetry. */
  cost?: number;
  /** Item / spell / merc id the action touched. */
  id?: number;
  name?: string;
}

/**
 * Optional game-side actions for the scripted player. Each one queues the same
 * order a real click/keypress would; none of them writes sim state directly.
 * The driver only calls what `capabilities()` advertises.
 */
export interface PlaytestActionHandlers {
  useSkill?: (index: number) => ActionOutcome;
  castSpell?: (id: number, target?: number) => ActionOutcome;
  hireMerc?: (index: number) => ActionOutcome;
  buyItems?: (slots: number[]) => ActionOutcome;
  sellItems?: (slots: number[]) => ActionOutcome;
  /** Walk to and pick up the nearest dropped item bag. */
  pickupLoot?: (radius?: number) => ActionOutcome;
  /** Spend one attribute point (`attr` 0..3: Body, Agility, Mind, Spirit). */
  spendStat?: (attr: number) => ActionOutcome;
  /** Spend one class-skill point on tree node `skillId`. */
  rankClassSkill?: (skillId: string) => ActionOutcome;
  /** Spend one skill point on a known spell's rank. */
  rankSpell?: (id: number) => ActionOutcome;
  /** Equip the pack's copy of `itemId` (the same order the Hero screen sends). */
  equipItem?: (itemId: number) => ActionOutcome;
}

export interface PlaytestBridgeHandlers extends PlaytestActionHandlers {
  readSnapshot: () => PlaytestSnapshot;
  onAct: (keys: Partial<BotInput> | undefined) => void;
  /** Read-only scan of every live unit of a hostile team near the hero. */
  onProbe?: (radius: number) => PlaytestProbeUnit[];
  /** Read-only garrison count for the zone the hero stands in. */
  onZonePopulation?: (
    zoneId: string | undefined,
    group: number,
  ) => PlaytestZonePopulation;
  /**
   * Click-to-move equivalent: queue a real move order for the hero (the engine
   * paths around props). Same mechanism the WASD bits use; no teleport.
   */
  onMoveTo?: (x: number, y: number) => void;
}

/** Which optional actions this build wired. Absent means "not available". */
export interface ActionCapabilities {
  skills: boolean;
  spells: boolean;
  hire: boolean;
  buy: boolean;
  sell: boolean;
  /** Attribute points can be spent. */
  stats: boolean;
  /** Class-tree / spell ranks can be bought. */
  skillTree: boolean;
  /** Pack items can be equipped. */
  equip: boolean;
}

const ACTIONS = [
  "useSkill",
  "castSpell",
  "hireMerc",
  "buyItems",
  "sellItems",
  "pickupLoot",
  "spendStat",
  "rankClassSkill",
  "rankSpell",
  "equipItem",
] as const;

function failed(reason: string): ActionOutcome {
  return { ok: false, reason };
}

/** Wrap one handler so a page-side throw becomes a plain refusal. */
function guard<Args extends unknown[]>(
  fn: ((...args: Args) => ActionOutcome) | undefined,
): ((...args: Args) => ActionOutcome) | undefined {
  if (typeof fn !== "function") return undefined;
  return (...args: Args) => {
    try {
      const outcome = fn(...args);
      if (!outcome || typeof outcome !== "object") return failed("empty");
      return outcome;
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      return failed(reason.slice(0, 120) || "error");
    }
  };
}

/**
 * Attach `snapshot`, `act` and `moveTo` to the already-installed
 * `window.__playtest`. Inert when telemetry is off, so nothing appears without
 * `?playtest=1`.
 */
export function installPlaytestBridge(
  handlers: PlaytestBridgeHandlers,
  enabled = telemetry.enabled,
): void {
  if (!enabled) return;
  const api = (globalThis as { __playtest?: Record<string, unknown> })
    .__playtest;
  if (!api) return;
  api.snapshot = handlers.readSnapshot;
  api.act = handlers.onAct;
  if (handlers.onMoveTo) api.moveTo = handlers.onMoveTo;
  if (handlers.onProbe) api.probe = handlers.onProbe;
  if (handlers.onZonePopulation)
    api.zonePopulation = handlers.onZonePopulation;
  const caps: ActionCapabilities = {
    skills: false,
    spells: false,
    hire: false,
    buy: false,
    sell: false,
    stats: false,
    skillTree: false,
    equip: false,
  };
  for (const name of ACTIONS) {
    // The actions take different arguments; the page-side caller is the
    // one that knows which shape it is passing.
    const fn = handlers[name] as
      | ((...args: unknown[]) => ActionOutcome)
      | undefined;
    const handler = guard(fn);
    if (!handler) continue;
    api[name] = handler;
    if (name === "useSkill") caps.skills = true;
    else if (name === "castSpell") caps.spells = true;
    else if (name === "hireMerc") caps.hire = true;
    else if (name === "buyItems") caps.buy = true;
    else if (name === "sellItems") caps.sell = true;
    else if (name === "spendStat") caps.stats = true;
    else if (name === "rankClassSkill" || name === "rankSpell")
      caps.skillTree = true;
    else if (name === "equipItem") caps.equip = true;
  }
  api.capabilities = () => ({ ...caps });
}
