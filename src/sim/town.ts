import { isBlockedAt } from '../map';
import { MERC_CAP, partyMercIds } from '../party';
import { rivalInParty } from './mercenary-bonds';
import { UNIQUE_ARTIFACTS, rollMagicItem } from './affixes';
import { Did, INV_MAX, SKILL_MAX, Why, addHeroXp, addItem, blocker, heroKnowsSpell, learnSpell, recalc, spellForHero, takeItem } from './hero';
import { mercPrice } from './difficulty';
import { getItemDef, getUnidentifiedName, DYNAMIC_ITEM_OFFSET, itemClassAllowed, ITEMS, Ik, itemId, transmuteItems, type ItemDef } from './items';
import { FP } from './path';
import { ALL_RUNES, runeShortName } from './runes';
import { revive } from './spells';
import { DEFS, Ord, hashStr } from './combat';
import { Rng } from './rng';
import { isSetItem, ALL_SET_ITEMS } from './sets';
import { SUPER_UNIQUES } from './super-uniques';
import { createMercenaryRecord, templeResurrectionCost, type MercenaryRecord } from './mercs';
import { registerHiredMerc } from './traitor-merc';
import { createSkillTreeState, respecSkills } from '../skills/engine';
import type { SkillClass } from '../skills/types';
import type { Sim } from './sim';
import { DAY_TICKS } from './daynight';
import { isShopOpen, nextDawnOffset } from './town-hours';

/**
 * Towns inside a mission: tavern (mercenaries, quests), shop (one trade screen) and school (spells,
 * skill training). The static part comes from the map file; the changing part (shop stock, quest
 * offers, active quests, who is inside) lives in the sim, is saved with it and only changes through
 * `town` commands, so a replay and a reloaded save play out exactly the same.
 */

export const Role = { Tavern: 0, Shop: 1, School: 2 } as const;
export const ROLE_COUNT = 3;
export const SHELF = 28; // shop shelf slots (a scrolling list)
const UNLIMITED_NAMES = new Set(['Healing Draught', 'Mana Draught', 'Scroll of Town Portal']);
/** Healing/mana draughts and Town Portal scrolls are unlimited: they stay on the shelf and can be bought in any quantity. */
export const isUnlimited = (id: number): boolean => {
  if (id < 0) return false;
  return UNLIMITED_NAMES.has(getItemDef(id)?.name ?? '');
};
export const OFFERS = 3;
export const MAX_QUESTS = 3;
/** Rerolls the player may ask for inside one shop visit, on top of the automatic roll on entry. */
export const MAX_SHOP_REFRESHES = 3;
const REACH = 4.5; // tiles from a building's centre to enter it
const CHECK_EVERY = 25; // quests are checked once a second

const MERCHANT_NPC_IDS = new Set([
  'npc-hobb-smith',
  'npc-marta-alchemist',
  'npc-bram-quartermaster',
  'npc-tull-water-seller',
  'npc-kors-shipwright',
  'npc-vok-forgemaster',
  'npc-elias-penitent',
  'field-border-peddler',
  'field-bridge-tinker',
]);

const MERCHANT_NPC_NAME_RE =
  /\b(blacksmith|smith|weaponsmith|forgemaster|armorer|armourer|merchant|trader|peddler|quartermaster|tinker|fence|shopkeeper|vendor|alchemist|water-seller)\b/i;

/** True when a town NPC serves as a merchant/vendor whose dialog can open the town shop. */
export function isTownMerchantNpc(npc: Pick<NpcDef, 'id' | 'name' | 'text'>): boolean {
  if (npc.id && MERCHANT_NPC_IDS.has(npc.id)) return true;
  if (npc.text === 'npc.kors') return true;
  return MERCHANT_NPC_NAME_RE.test(npc.name);
}

export interface MercDef {
  unit: number; // a dormant team-0 unit of the map
  price: number;
}
export interface NpcDef {
  /** Content id (npcs.json) for quest givers. */
  id?: string;
  name: string;
  x: number;
  y: number;
  text: string; // key into the map text
}
export interface TownDef {
  name: string;
  tavern?: number; // index among the map's House objects
  shop?: number;
  school?: number;
  tiers?: [number, number]; // shop and quest item tiers, default 1..2
  spells?: number[]; // spells the school teaches
  mercs?: MercDef[];
  npcs?: NpcDef[];
}

export type TownNpcRole = 'smith' | 'innkeeper' | 'mage' | 'priest' | 'guard' | 'villager' | 'teacher';
export type TownNpcPose = 'anvil' | 'counter' | 'patron' | 'altar' | 'gate_vigil' | 'instruct';

export interface TownHubNpc {
  id: string;
  name: string;
  role: TownNpcRole;
  x: number;
  y: number;
  pose: TownNpcPose;
  frameOffset: number;
  ambientBark?: string;
}

/** A town with its buildings resolved to tiles. Built from the map, never saved. */
export interface TownRt {
  def: TownDef;
  centre: ([number, number] | null)[]; // by role, in tiles
  door: ([number, number] | null)[]; // free tile in front of each building
  hubNpcs?: TownHubNpc[];
}

export const QuestType = { Slay: 0, Cull: 1, Clear: 2, Hunt: 3, Timed: 4, Scout: 5, Patrol: 6, Deliver: 7, Fetch: 8, Wealth: 9, Gather: 10, Practice: 11, Guard: 12 } as const;
export const QUEST_TYPES = 13;

export interface Quest {
  type: number;
  town: number;
  reward: number;
  a: number; // type-specific: target unit, kind, count, item, skill
  b: number; // type-specific: count, time limit in ticks, seconds needed
  base: number; // counter value when accepted
  start: number; // tick accepted
  ids: number[]; // Clear: the foes to kill
  pts: number[]; // x0, y0, x1, y1, ... tiles to reach
  prog: number; // Patrol: next point; Guard: ticks held
}

export interface BountyContract {
  id: string;
  bossId: string;
  name: string;
  title: string;
  act: number;
  family: string;
  rewardGold: number;
  rewardRune?: string;
  isGrailTarget: boolean;
  summary: string;
  accepted: boolean;
  completed: boolean;
  claimed?: boolean;
}

export interface TownState {
  stock: number[][]; // per town, item id per shelf slot (-1 empty)
  stockRolled?: boolean[]; // true once stock has been rolled during the current visit
  stockVisits?: number[]; // completed shop visits per town; drives the deterministic shelf seed
  stockRefreshes?: number[]; // explicit rerolls already used during the current visit
  offers: Quest[][]; // per town
  quests: Quest[];
  inside: number; // town * ROLE_COUNT + role, or -1
  paid: number; // gold earned from quests, all told
  forge?: number; // campaign forge level: shop stock reaches this many tiers higher
  barracks?: number; // campaign barracks: percent off hire fees
  bounties?: BountyContract[][]; // per town
  mercenaries?: MercenaryRecord[]; // active hired mercenary veterancy records
  fallenVeterans?: MercenaryRecord[]; // list of fallen veterans for temple resurrection
  reserveMercs?: { kind: number; hpPct: number }[]; // overflow mercs preserved when a map lacks reserve slots
}

export type TownOp =
  | 'enter'
  | 'leave'
  | 'refresh'
  | 'buy'
  | 'sell'
  | 'deal'
  | 'hire'
  | 'revive'
  | 'learn'
  | 'train'
  | 'accept'
  | 'gamble'
  | 'transmute'
  | 'identify_all'
  | 'temple_revive'
  | 'accept_bounty'
  | 'claim_bounty'
  | 'respec'
  | 'rest';
/** `v`: role (enter), merc index (hire), spell (learn), skill (train), offer (accept), slot (gamble). `list`: shelf slots (buy) or item ids (sell). */
export type TownCommand = { type: 'town'; op: TownOp; town: number; v?: number; list?: number[]; list2?: number[] };
/** `deal`: `list` = shelf slots to buy (unlimited potions may repeat), `list2` = item ids to sell; settled together, sales first. */

/** Gold cost to gamble for unknown riches at the merchant (Smuggler's Casket). Scales with hero progression. */
export function gambleCost(sim: Sim): number {
  const h = sim.hero;
  if (!h) return 250;
  const power = Math.max(1, Math.floor(h.attr.reduce((a, b) => a + b, 0) / 4) + h.skill.reduce((a, b) => a + b, 0));
  // Floor 250 keeps the expected resale value of a gamble (~218g at the audit's odds)
  // below the price at every power level; the old 150 floor gave new heroes free EV.
  return Math.max(250, power * 35);
}

/** Town fx (cb.emit types): 20 quest paid (v reward, el type), 21 quest failed (el type), 22 mercenary hired (v unit), 23 trade (v gold, el 0 bought 1 sold 2 learned 3 trained). */
/** Gold to raise a fallen hired mercenary at the tavern: 60% of the hire fee, at least 1. */
export const reviveFee = (hireFee: number): number => Math.max(1, Math.floor((hireFee * 60) / 100));

/** A hired or raised mercenary escorts the hero instead of standing at the tavern door. */
function followHero(sim: Sim, u: number): void {
  const h = sim.hero?.id ?? -1;
  if (h < 0 || h === u || sim.cb.hp[h] <= 0) return;
  sim.cb.ord[u] = Ord.Defend;
  sim.cb.aux[u] = h;
  sim.cb.tgt[u] = -1;
}

export const Tfx = { Paid: 20, Failed: 21, Hired: 22, Trade: 23, Rested: 24 } as const;

/** Generate deterministic regional bounty contracts from Super-Unique bosses for the town's tavern board. */
export function generateTownBounties(townIndex: number, act = 1): BountyContract[] {
  const safeAct = (Math.min(4, Math.max(1, act)) as 1 | 2 | 3 | 4);
  const actBosses = SUPER_UNIQUES.filter((b) => b.act === safeAct);
  const pool = actBosses.length > 0 ? actBosses : SUPER_UNIQUES;
  const count = Math.min(3, pool.length);
  const result: BountyContract[] = [];
  const RUNES = ALL_RUNES.map((r) => r.name);

  for (let i = 0; i < count; i++) {
    const boss = pool[(townIndex * 2 + i) % pool.length];
    const runeIndex = (townIndex * 3 + i * 2 + (safeAct - 1) * 6) % RUNES.length;
    result.push({
      id: `bounty-${townIndex}-${boss.id}`,
      bossId: boss.id,
      name: boss.name,
      title: boss.title,
      act: boss.act,
      family: boss.family,
      rewardGold: 250 * boss.tier + (boss.act * 150),
      rewardRune: RUNES[runeIndex],
      isGrailTarget: i === 0 || boss.tier === 5,
      summary: boss.summary,
      accepted: false,
      completed: false,
    });
  }
  return result;
}

export function newTownState(towns: number, act = 1): TownState {
  return {
    stock: Array.from({ length: towns }, () => Array<number>(SHELF).fill(-1)),
    stockRolled: Array<boolean>(towns).fill(false),
    stockVisits: Array<number>(towns).fill(0),
    stockRefreshes: Array<number>(towns).fill(0),
    offers: Array.from({ length: towns }, () => []),
    quests: [],
    inside: -1,
    paid: 0,
    bounties: Array.from({ length: towns }, (_, i) => generateTownBounties(i, act)),
    mercenaries: [],
    fallenVeterans: [],
  };
}

export const cloneTown = (t: TownState): TownState => structuredClone(t);

// ---- prices ----

const UNIQUE_NAMES = new Set(UNIQUE_ARTIFACTS.map((u) => u.name));

export function isUniqueItem(d: ItemDef): boolean {
  return UNIQUE_NAMES.has(d.name) || d.tier >= 5 || d.rarity === 'unique' || d.rarity === 'artifact';
}

export function isSetPiece(d: ItemDef): boolean {
  return isSetItem(d.name) || d.rarity === 'set' || Boolean(d.set);
}

export type ItemRarity = 'normal' | 'magic' | 'rare' | 'set' | 'unique';

export function itemRarity(d: ItemDef): ItemRarity {
  if (!d) return 'normal';
  if (d.rarity) {
    const r = d.rarity.toLowerCase();
    if (r === 'unique' || r === 'artifact') return 'unique';
    if (r === 'set') return 'set';
    if (r === 'rare') return 'rare';
    if (r === 'magic') return 'magic';
    if (r === 'normal' || r === 'common') return 'normal';
  }
  if (isUniqueItem(d)) return 'unique';
  if (isSetPiece(d)) return 'set';
  if (d.tier >= 4) return 'rare';
  if (d.tier >= 2) return 'magic';
  return 'normal';
}

export function priceOf(id: number): number {
  const d = getItemDef(id);
  if (!d) return 0;
  if (d.kind === Ik.Gear) {
    const base = 30 * d.tier * d.tier;
    const rarity = itemRarity(d);
    switch (rarity) {
      case 'magic':
        return Math.round(base * 1.8);
      case 'rare':
        return Math.round(base * 3.5);
      case 'set':
        return Math.round(base * 5.0);
      case 'unique':
        return Math.round(base * 8.5);
      case 'normal':
      default:
        return base;
    }
  }
  if (d.kind === Ik.Potion) {
    if (d.grow) return 150 * d.tier;
    // pack 6b economy: [tier 1, greater] prices for healing and mana draughts
    const row = d.restore ? [30, 95] : [25, 85];
    return d.tier <= 1 ? row[0] : row[1];
  }
  return 50 * d.tier * (d.w > 1 ? 2 : 1);
}
export const sellPrice = (id: number): number => priceOf(id) >> 1;

/** The scroll or tome that teaches spell `s` (lowest tier), or -1. */
export function teacherOf(s: number): number {
  let best = -1;
  ITEMS.forEach((d, id) => {
    if (d.kind === Ik.Learn && d.spell === s && (best < 0 || d.tier < ITEMS[best].tier)) best = id;
  });
  return best;
}
export function spellPrice(s: number): number {
  const t = teacherOf(s);
  return t < 0 ? 80 : 100 * ITEMS[t].tier;
}
export const trainPrice = (level: number): number => 60 * (level + 1) * (level + 1);

/**
 * Armour upkeep after a mission: every blow the hero took wears each piece that covers the part it landed on,
 * at 1/40 of the piece's price (at least 1 gold). Bare parts cost nothing.
 */
export function upkeepFee(hits: readonly number[], eq: readonly number[]): number {
  let fee = 0;
  for (const id of eq) {
    if (id < 0) continue;
    const d = getItemDef(id);
    if (!d || d.cover === 0) continue;
    const wear = Math.max(1, Math.floor(priceOf(id) / 40));
    for (let k = 0; k < hits.length; k++) if ((d.cover >> k) & 1) fee += hits[k] * wear;
  }
  return fee;
}

// ---- setup ----

/** Resolve the towns of a map: building centres, doors, and ambient town hub NPCs. */
export function buildTowns(sim: Sim, defs: readonly TownDef[]): TownRt[] {
  const houses = sim.map.objects.filter((o) => o.kind === 1);
  return defs.map((def, idx) => {
    const centre: TownRt['centre'] = [];
    const door: TownRt['door'] = [];
    [def.tavern, def.shop, def.school].forEach((b, role) => {
      const h = b === undefined ? undefined : houses[b];
      centre[role] = h ? [h.x + 1, h.y + 1] : null;
      door[role] = h ? freeNear(sim, h.x, h.y + 2) : null;
    });
    const hubNpcs = generateTownHubNpcs(sim, idx, def, centre);
    return { def, centre, door, hubNpcs };
  });
}

/**
 * Deterministically populate ambient town hub characters with idle poses:
 * - Smith at the anvil near the smithy/shop
 * - Innkeeper and tavern patrons near the tavern door
 * - Priest / temple figure in contemplation near the arcane sanctum/school
 * - Gate guards standing vigilant watch at the perimeter
 */
export function generateTownHubNpcs(
  sim: Sim,
  townIndex: number,
  def: TownDef,
  centre: ([number, number] | null)[],
): TownHubNpc[] {
  const list: TownHubNpc[] = [];
  const occupied = new Set<string>();
  // TEACHERS: never place a hub NPC (teacher, smith, guard...) on a tile already held by an authored NPC
  for (const npc of def.npcs ?? []) occupied.add(`${npc.x},${npc.y}`);
  const mark = (pos: [number, number]): [number, number] => {
    occupied.add(`${pos[0]},${pos[1]}`);
    return pos;
  };
  const findFree = (cx: number, cy: number, preferredDx = 0, preferredDy = 1): [number, number] => {
    for (let r = 0; r < 7; r++) {
      for (let dy = -r; dy <= r; dy++) {
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const tx = cx + dx;
          const ty = cy + dy;
          if (occupied.has(`${tx},${ty}`)) continue;
          if (!isBlockedAt(sim.map, tx, ty)) {
            return mark([tx, ty]);
          }
        }
      }
    }
    return mark([cx + preferredDx, cy + preferredDy]);
  };

  // 1. Smith at anvil near the shop/forge
  const shopPos = centre[Role.Shop];
  if (shopPos) {
    const pos = findFree(shopPos[0], shopPos[1] + 1);
    list.push({
      id: `town-${townIndex}-smith`,
      name: `${def.name} Blacksmith`,
      role: 'smith',
      x: pos[0],
      y: pos[1],
      pose: 'anvil',
      frameOffset: 0,
      ambientBark: 'Cold iron tempers best with steady breath and heavy blows.',
    });
  }

  // 2. Innkeeper and Tavern patrons near tavern
  const tavernPos = centre[Role.Tavern];
  if (tavernPos) {
    const posKeeper = findFree(tavernPos[0], tavernPos[1] + 1);
    list.push({
      id: `town-${townIndex}-innkeeper`,
      name: `${def.name} Innkeeper`,
      role: 'innkeeper',
      x: posKeeper[0],
      y: posKeeper[1],
      pose: 'counter',
      frameOffset: 1,
      ambientBark: 'Warm stew and dry straw await, weary traveler.',
    });
    const posPatron = findFree(tavernPos[0] + 1, tavernPos[1] + 1);
    list.push({
      id: `town-${townIndex}-patron`,
      name: 'Tavern Patron',
      role: 'villager',
      x: posPatron[0],
      y: posPatron[1],
      pose: 'patron',
      frameOffset: 2,
      ambientBark: 'Another flagon of heather ale before the night watch begins.',
    });
  }

  // 3. Priest / Temple figure near school/temple
  const schoolPos = centre[Role.School];
  if (schoolPos) {
    const posPriest = findFree(schoolPos[0], schoolPos[1] + 1);
    list.push({
      id: `town-${townIndex}-priest`,
      name: `${def.name} Temple Priest`,
      role: 'priest',
      x: posPriest[0],
      y: posPriest[1],
      pose: 'altar',
      frameOffset: 3,
      ambientBark: 'The astral ward holds true as long as we keep vigil.',
    });
    // TEACHERS: skill teachers at the sanctum/school (visible in settlements; drill skills and teach spells)
    const posArms = findFree(schoolPos[0] - 1, schoolPos[1] + 1, -1, 1);
    list.push({
      id: `town-${townIndex}-arms-master`,
      name: `${def.name} Arms-Master`,
      role: 'teacher',
      x: posArms[0],
      y: posArms[1],
      pose: 'instruct',
      frameOffset: 4,
      ambientBark: 'Unspent skill points are dead weight. Step onto the sand and I will drill them into steel.',
    });
    const posLore = findFree(schoolPos[0] + 1, schoolPos[1] + 1, 1, 1);
    list.push({
      id: `town-${townIndex}-spell-scribe`,
      name: `${def.name} Spell-Scribe`,
      role: 'teacher',
      x: posLore[0],
      y: posLore[1],
      pose: 'instruct',
      frameOffset: 5,
      ambientBark: 'Every spell starts as a written lesson. The sanctum keeps the ones you have not learned yet.',
    });
  }

  // 4. Gate Guards at the perimeter / approaches
  const baseAnchor = shopPos ?? tavernPos ?? schoolPos;
  if (baseAnchor) {
    const guard1 = findFree(baseAnchor[0] - 3, baseAnchor[1] + 2);
    list.push({
      id: `town-${townIndex}-guard-gate`,
      name: `${def.name} Gate Guard`,
      role: 'guard',
      x: guard1[0],
      y: guard1[1],
      pose: 'gate_vigil',
      frameOffset: 0,
      ambientBark: 'Halt, traveler. Sheathe your blades inside the settlement.',
    });
    const guard2 = findFree(baseAnchor[0] + 3, baseAnchor[1] - 2);
    list.push({
      id: `town-${townIndex}-guard-watch`,
      name: `${def.name} Watch Guard`,
      role: 'guard',
      x: guard2[0],
      y: guard2[1],
      pose: 'gate_vigil',
      frameOffset: 2,
      ambientBark: 'Keep a watchful eye on the ridges. Raiders scout the borders.',
    });
  }

  return list;
}

function freeNear(sim: Sim, x: number, y: number): [number, number] {
  for (let r = 0; r < 8; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (!isBlockedAt(sim.map, x + dx, y + dy)) return [x + dx, y + dy];
      }
    }
  }
  return [x, y];
}

// ---- helpers ----

const heroTile = (sim: Sim): [number, number] => [sim.x[sim.hero!.id] / FP, sim.y[sim.hero!.id] / FP];
const near = (sim: Sim, x: number, y: number, r: number): boolean => {
  const [hx, hy] = heroTile(sim);
  return Math.abs(hx - x - 0.5) <= r && Math.abs(hy - y - 0.5) <= r;
};
const foe = (sim: Sim, u: number): boolean => sim.team[u] !== 0 && sim.cb.hp[u] > 0 && sim.hidden[u] === 0;
function deadFoes(sim: Sim, kind: number): number {
  let n = 0;
  for (let u = 0; u < sim.count; u++) if (sim.team[u] !== 0 && sim.cb.hp[u] <= 0 && (kind < 0 || sim.cb.kind[u] === kind)) n++;
  return n;
}
const packCount = (sim: Sim): number => sim.hero!.inv.reduce((n, s) => n + s.n, 0);

function emit(sim: Sim, type: number, v: number, el: number): void {
  const i = sim.hero ? sim.hero.id : 0;
  sim.cb.emit(type, sim.x[i], sim.y[i], v, el);
}
function refuse(sim: Sim, why: number): void {
  emit(sim, 15, why, 0);
}

// ---- commands ----

/**
 * Shelf seed for one shop stop. Mixing the world seed with the town, the completed visit count and the
 * reroll count keeps a reload/replay identical while still giving each visit a distinct shelf.
 */
function stockSeed(sim: Sim, town: number, visit: number, refresh: number): number {
  let h = sim.mapSeed ^ 0x9e3779b1;
  h = Math.imul(h ^ (town + 1), 0x85ebca6b);
  h = Math.imul(h ^ (visit + 1), 0xc2b2ae35);
  h = Math.imul(h ^ (refresh + 1), 0x27d4eb2f);
  h ^= h >>> 15;
  return h >>> 0 || 1;
}

export function townCommand(sim: Sim, cmd: TownCommand): void {
  const h = sim.hero;
  const st = sim.town;
  const rt = sim.towns[cmd.town];
  if (h === null || rt === undefined) return;
  if (sim.cb.hp[h.id] <= 0) {
    refuse(sim, Why.Dead);
    return;
  }
  if (cmd.op === 'enter') {
    const role = cmd.v ?? -1;
    const c = rt.centre[role];
    if (!c) return;
    const nearBuilding = near(sim, c[0] - 0.5, c[1] - 0.5, REACH);
    const nearMerchant =
      role === Role.Shop &&
      Boolean(rt.def.npcs?.some((n) => isTownMerchantNpc(n) && near(sim, n.x, n.y, REACH)));
    if (!nearBuilding && !nearMerchant) {
      refuse(sim, Why.Far);
      return;
    }
    // Paket 18 claim 3: the shop keeps 07:00–19:00 hours; at night the door stays shut.
    if (role === Role.Shop && !isShopOpen(sim.tick + sim.dayOffset)) {
      refuse(sim, Why.Closed);
      return;
    }
    st.inside = cmd.town * ROLE_COUNT + role;
    if (role === Role.Shop) {
      st.stockRolled = st.stockRolled ?? Array<boolean>(sim.towns.length).fill(false);
      st.stockVisits = st.stockVisits ?? Array<number>(sim.towns.length).fill(0);
      st.stockRefreshes = st.stockRefreshes ?? Array<number>(sim.towns.length).fill(0);
      if (!st.stockRolled[cmd.town]) {
        st.stockRefreshes[cmd.town] = 0;
        rollStock(sim, cmd.town, new Rng(stockSeed(sim, cmd.town, st.stockVisits[cmd.town], 0)));
        st.stockRolled[cmd.town] = true;
      }
    }
    if (role === Role.Tavern) {
      handIn(sim, cmd.town);
      rollOffers(sim, cmd.town);
    }
    return;
  }
  if (cmd.op === 'leave') {
    const leftShop = st.inside === cmd.town * ROLE_COUNT + Role.Shop;
    st.inside = -1;
    if (leftShop) {
      // Leaving the shop ends the visit: the next entry rolls a fresh shelf (audit P1-1).
      st.stockVisits = st.stockVisits ?? Array<number>(sim.towns.length).fill(0);
      st.stockRefreshes = st.stockRefreshes ?? Array<number>(sim.towns.length).fill(0);
      st.stockRolled = st.stockRolled ?? Array<boolean>(sim.towns.length).fill(false);
      st.stockVisits[cmd.town] = (st.stockVisits[cmd.town] ?? 0) + 1;
      st.stockRefreshes[cmd.town] = 0;
      st.stockRolled[cmd.town] = false;
    }
    return;
  }
  if (cmd.op === 'refresh') {
    if (st.inside !== cmd.town * ROLE_COUNT + Role.Shop) return;
    st.stockVisits = st.stockVisits ?? Array<number>(sim.towns.length).fill(0);
    st.stockRefreshes = st.stockRefreshes ?? Array<number>(sim.towns.length).fill(0);
    st.stockRolled = st.stockRolled ?? Array<boolean>(sim.towns.length).fill(false);
    if ((st.stockRefreshes[cmd.town] ?? 0) >= MAX_SHOP_REFRESHES) {
      refuse(sim, Why.None);
      return;
    }
    st.stockRefreshes[cmd.town] = (st.stockRefreshes[cmd.town] ?? 0) + 1;
    rollStock(
      sim,
      cmd.town,
      new Rng(stockSeed(sim, cmd.town, st.stockVisits[cmd.town] ?? 0, st.stockRefreshes[cmd.town])),
    );
    st.stockRolled[cmd.town] = true;
    return;
  }
  if (cmd.op === 'identify_all') {
    let count = 0;
    for (const stack of h.inv) {
      const d = sim.getItemDef(stack.item);
      if (d && d.unidentified) {
        d.unidentified = false;
        if (d.trueName) d.name = d.trueName;
        count++;
      }
    }
    for (let s = 0; s < h.eq.length; s++) {
      const eqId = h.eq[s];
      if (eqId >= 0) {
        const d = sim.getItemDef(eqId);
        if (d && d.unidentified) {
          d.unidentified = false;
          if (d.trueName) d.name = d.trueName;
          count++;
        }
      }
    }
    if (count > 0) {
      sim.cb.emit(7, sim.x[h.id], sim.y[h.id], count, 0);
    }
    return;
  }
  const role = {
    buy: Role.Shop,
    sell: Role.Shop,
    deal: Role.Shop,
    gamble: Role.Shop,
    transmute: Role.Shop,
    hire: Role.Tavern,
    revive: Role.Tavern,
    accept: Role.Tavern,
    accept_bounty: Role.Tavern,
    claim_bounty: Role.Tavern,
    learn: Role.School,
    train: Role.School,
    respec: Role.School,
    temple_revive: Role.School,
    rest: Role.Tavern,
  }[cmd.op];
  if (st.inside !== cmd.town * ROLE_COUNT + role) return;
  const gold = sim.cb.gold;
  const v = cmd.v ?? -1;
  switch (cmd.op) {
    case 'rest': {
      // Tavern sleep (paket18-020 §6.1, claim 3): skip the clock to the next 06:00 without
      // stepping intermediate ticks, restore the hero and any living hired merc to full HP/MP.
      // No gold is charged yet: the inn price awaits a separate economy decision.
      // sim.now() applies the command one tick ahead (tick++) and rolls it back after; the
      // clock the player sees is `sim.tick + dayOffset`, so aim at that (tick - 1 in here).
      const delta = nextDawnOffset(sim.tick - 1, sim.dayOffset);
      sim.dayOffset = (((sim.dayOffset + delta) % DAY_TICKS) + DAY_TICKS) % DAY_TICKS;
      for (let i = 0; i < sim.count; i++) {
        if (sim.team[i] !== 0 || sim.hidden[i] !== 0 || sim.cb.hp[i] <= 0) continue;
        sim.cb.hp[i] = sim.cb.hpMax[i];
        sim.cb.mana[i] = sim.cb.manaMax[i];
      }
      sim.cb.emit(Tfx.Rested, sim.x[h.id], sim.y[h.id], 0, 0);
      return;
    }
    case 'transmute': {
      if (!cmd.list || cmd.list.length !== 3) {
        refuse(sim, Why.None);
        return;
      }
      const res = transmuteItems(h.inv, cmd.list);
      if (!res) {
        refuse(sim, Why.None);
        return;
      }
      sim.cb.emit(Tfx.Trade, sim.x[h.id], sim.y[h.id], 0, 4);
      recalc(sim);
      return;
    }
    case 'gamble': {
      const cost = gambleCost(sim);
      if (cost > gold[0]) {
        refuse(sim, Why.Gold);
        return;
      }
      if (h.inv.length >= INV_MAX) {
        refuse(sim, Why.Full);
        return;
      }

      const targetSlot = cmd.v !== undefined && cmd.v >= 0 ? cmd.v : undefined;
      const classOk = (d: ItemDef): boolean => itemClassAllowed(d, h.cls);

      const lootRng = sim.lootRng ?? sim.rng;

      // classic ARPG Gambling Probabilities:
      // 89.0% Magic (roll < 8900)
      // 10.0% Rare (8900 <= roll < 9900)
      // 0.8% Set (9900 <= roll < 9980)
      // 0.2% Unique (9980 <= roll < 10000)
      const roll = lootRng.int(10000);
      let wonId = -1;
      let wonQuality: 'magic' | 'rare' | 'set' | 'unique' = 'magic';
      let targetDef: ItemDef | undefined;

      if (roll >= 9980) {
        // 0.2% Unique Artifact
        wonQuality = 'unique';
        let cand = UNIQUE_ARTIFACTS.map((u) => ({ id: itemId(u.name), def: u as ItemDef })).filter((x) => x.id >= 0 && classOk(x.def));
        if (targetSlot !== undefined) {
          const filtered = cand.filter((x) => x.def.slot === targetSlot);
          if (filtered.length > 0) cand = filtered;
        }
        if (cand.length > 0) {
          const pick = cand[lootRng.int(cand.length)];
          wonId = pick.id;
          targetDef = pick.def;
        }
      }

      if (wonId < 0 && roll >= 9900) {
        // 0.8% Set Piece
        wonQuality = 'set';
        let cand = ALL_SET_ITEMS.map((s) => ({ id: itemId(s.name), def: s as ItemDef })).filter((x) => x.id >= 0 && classOk(x.def));
        if (targetSlot !== undefined) {
          const filtered = cand.filter((x) => x.def.slot === targetSlot);
          if (filtered.length > 0) cand = filtered;
        }
        if (cand.length > 0) {
          const pick = cand[lootRng.int(cand.length)];
          wonId = pick.id;
          targetDef = pick.def;
        }
      }

      if (wonId < 0 && roll >= 8900) {
        // 10% Rare Gear (tier 4..5)
        wonQuality = 'rare';
        const cand: { id: number; def: ItemDef }[] = [];
        ITEMS.forEach((d, id) => {
          if (d.kind === Ik.Gear && !isUniqueItem(d) && !isSetPiece(d) && classOk(d)) {
            if (d.tier >= 4 && d.tier <= 5) {
              if (targetSlot === undefined || d.slot === targetSlot) cand.push({ id, def: d });
            }
          }
        });
        if (cand.length === 0 && targetSlot !== undefined) {
          ITEMS.forEach((d, id) => {
            if (d.kind === Ik.Gear && !isUniqueItem(d) && !isSetPiece(d) && d.tier >= 4 && classOk(d)) cand.push({ id, def: d });
          });
        }
        if (cand.length > 0) {
          const pick = cand[lootRng.int(cand.length)];
          wonId = pick.id;
          targetDef = pick.def;
        }
      }

      if (wonId < 0) {
        // 89% Magic Gear (tier 1..3)
        wonQuality = 'magic';
        const cand: { id: number; def: ItemDef }[] = [];
        ITEMS.forEach((d, id) => {
          if (d.kind === Ik.Gear && !isUniqueItem(d) && !isSetPiece(d) && classOk(d)) {
            if (d.tier >= 1 && d.tier <= 3) {
              if (targetSlot === undefined || d.slot === targetSlot) cand.push({ id, def: d });
            }
          }
        });
        if (cand.length === 0 && targetSlot !== undefined) {
          ITEMS.forEach((d, id) => {
            if (d.kind === Ik.Gear && !isUniqueItem(d) && !isSetPiece(d) && classOk(d)) cand.push({ id, def: d });
          });
        }
        if (cand.length > 0) {
          const pick = cand[lootRng.int(cand.length)];
          wonId = pick.id;
          targetDef = pick.def;
        }
      }

      if (wonId < 0) {
        const pool: number[] = [];
        ITEMS.forEach((d, id) => {
          if (d.kind === Ik.Gear && !isUniqueItem(d) && classOk(d)) {
            if (targetSlot === undefined || d.slot === targetSlot) pool.push(id);
          }
        });
        if (pool.length === 0) {
          ITEMS.forEach((d, id) => {
            if (d.kind === Ik.Gear && !isUniqueItem(d) && classOk(d)) pool.push(id);
          });
        }
        wonId = pool[lootRng.int(pool.length)];
        targetDef = getItemDef(wonId);
      }

      // Create unidentified instance for slot-targeted mystery gamble
      let finalWonId = wonId;
      if (targetSlot !== undefined && targetDef && typeof sim.createItemInstance === 'function') {
        const unIdName = getUnidentifiedName(targetDef);
        const unIdDef: ItemDef = {
          ...targetDef,
          unidentified: true,
          trueName: targetDef.name,
          name: unIdName,
          rarity: wonQuality,
        };
        const inst = sim.createItemInstance(wonId, wonQuality, unIdDef);
        finalWonId = inst.id;
      }

      let why = addItem(h, finalWonId);
      if (why === Why.None && h.inv.length < INV_MAX) {
        h.inv.push({ item: finalWonId, n: 1 });
        why = 0;
      }
      if (why) {
        refuse(sim, why);
        return;
      }

      gold[0] -= cost;
      if (sim.cb?.mod) recalc(sim);
      emit(sim, Tfx.Trade, cost, 0);
      return;
    }
    case 'buy':
    case 'sell':
    case 'deal': {
      const buyList = cmd.op === 'sell' ? [] : (cmd.list ?? []);
      const sellList = cmd.op === 'sell' ? (cmd.list ?? []) : cmd.op === 'deal' ? (cmd.list2 ?? []) : [];
      const shelf = st.stock[cmd.town];
      // Sales first, so their gold and pack room fund the purchases of the same deal.
      let got = 0;
      for (const id of sellList) {
        if (id < 0 || sim.getItemDef(id)?.keep === true || !takeItem(h, id)) continue;
        got += sellPrice(id);
        sim.destroyItemInstance(id);
      }
      gold[0] += got;
      const seen = new Set<number>();
      const slots = buyList.filter((k) => {
        if (k < 0 || k >= SHELF || shelf[k] < 0) return false;
        const item = sim.getItemDef(shelf[k]);
        if (!item || !itemClassAllowed(item, h.cls)) return false;
        if (isUnlimited(shelf[k])) return true;
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
      const cost = slots.reduce((n, k) => n + priceOf(shelf[k]), 0);
      let spent = 0;
      if (cost <= gold[0]) {
        for (const k of slots) {
          const why = addItem(h, shelf[k]);
          if (why) {
            refuse(sim, why);
            break;
          }
          spent += priceOf(shelf[k]);
          if (!isUnlimited(shelf[k])) shelf[k] = -1;
        }
      } else if (slots.length) refuse(sim, Why.Gold);
      gold[0] -= spent;
      if (got || spent) recalc(sim);
      if (spent) emit(sim, Tfx.Trade, spent, 0);
      if (got) emit(sim, Tfx.Trade, got, 1);
      return;
    }
    case 'hire': {
      const m = rt.def.mercs?.[v];
      if (!m || sim.hidden[m.unit] === 0 || sim.cb.hp[m.unit] <= 0) return;
      const fee = mercPrice(sim, m.price);
      // Q33: up to MERC_CAP mercenaries (Hero + 2). Carried-over mercenaries occupy the same
      // party slots; rivals refuse to serve together (src/sim/mercenary-bonds.ts).
      const partyMercs = partyMercIds(sim).filter((u) => u !== m.unit);
      if (partyMercs.length >= MERC_CAP) {
        refuse(sim, Why.Busy);
        return;
      }
      if (rivalInParty(sim, v, (rt.def.mercs ?? []).map((o) => o.unit)) !== null) {
        refuse(sim, Why.Busy);
        return;
      }
      if (fee > gold[0]) {
        refuse(sim, Why.Gold);
        return;
      }
      gold[0] -= fee;
      const [dx, dy] = rt.door[Role.Tavern]!;
      const u = m.unit;
      sim.x[u] = sim.tx[u] = sim.cb.px[u] = Math.round((dx + 0.5) * FP);
      sim.y[u] = sim.ty[u] = sim.cb.py[u] = Math.round((dy + 0.5) * FP);
      sim.stop(u);
      sim.hidden[u] = 0;
      st.mercenaries = st.mercenaries ?? [];
      if (!st.mercenaries.some((rec) => rec.unitId === u)) {
        st.mercenaries.push(createMercenaryRecord(`merc-${u}`, DEFS[sim.cb.kind[u]]?.name ?? 'Mercenary', sim.cb.kind[u], u, fee));
      }
      registerHiredMerc(sim.traitorMerc, u, DEFS[sim.cb.kind[u]]?.name ?? 'Mercenary');
      followHero(sim, u);
      sim.cb.recount(sim.team);
      emit(sim, Tfx.Hired, u, 0);
      return;
    }
    case 'revive': {
      const m = rt.def.mercs?.[v];
      if (!m || sim.hidden[m.unit] !== 0 || sim.cb.hp[m.unit] > 0) return;
      const activeMercs = partyMercIds(sim).filter((u) => u !== m.unit);
      if (activeMercs.length >= MERC_CAP) {
        refuse(sim, Why.Busy);
        return;
      }
      const fee = reviveFee(mercPrice(sim, m.price));
      if (fee > gold[0]) {
        refuse(sim, Why.Gold);
        return;
      }
      gold[0] -= fee;
      const [dx, dy] = rt.door[Role.Tavern]!;
      const u = m.unit;
      revive(sim, u);
      sim.cb.hp[u] = sim.cb.hpMax[u];
      if (st.fallenVeterans) {
        const fvIdx = st.fallenVeterans.findIndex((vet) => vet.unitId === u);
        if (fvIdx >= 0) st.fallenVeterans.splice(fvIdx, 1);
      }
      const mercRec = st.mercenaries?.find((rec) => rec.unitId === u);
      if (mercRec) mercRec.fallen = false;
      sim.x[u] = sim.tx[u] = sim.cb.px[u] = Math.round((dx + 0.5) * FP);
      sim.y[u] = sim.ty[u] = sim.cb.py[u] = Math.round((dy + 0.5) * FP);
      sim.stop(u);
      followHero(sim, u);
      emit(sim, Tfx.Hired, u, 1);
      return;
    }
    case 'learn': {
      if (!(rt.def.spells ?? []).includes(v)) return;
      if (heroKnowsSpell(h, v)) {
        refuse(sim, Why.Known);
        return;
      }
      if (!spellForHero(h, v)) {
        refuse(sim, Why.Class);
        return;
      }
      const t = teacherOf(v);
      if (t >= 0 && blocker(h, t) === Why.Need) {
        refuse(sim, Why.Need);
        return;
      }
      const p = spellPrice(v);
      if (p > gold[0]) {
        refuse(sim, Why.Gold);
        return;
      }
      gold[0] -= p;
      learnSpell(h, v);
      recalc(sim);
      emit(sim, Tfx.Trade, p, 2);
      if (t >= 0) emit(sim, 14, t, Did.Learn);
      return;
    }
    case 'train': {
      if (v < 0 || v > 2) return;
      if (h.skill[v] >= SKILL_MAX) {
        refuse(sim, Why.NoEffect);
        return;
      }
      const p = trainPrice(h.skill[v]);
      if (p > gold[0]) {
        refuse(sim, Why.Gold);
        return;
      }
      gold[0] -= p;
      h.skill[v]++;
      h.use[v] = 0;
      recalc(sim);
      emit(sim, Tfx.Trade, p, 3);
      emit(sim, 6, v, h.skill[v]);
      return;
    }
    case 'respec': {
      if (!h.classSkills || Object.keys(h.classSkills).length === 0) {
        refuse(sim, Why.NoEffect);
        return;
      }
      const cls: SkillClass = h.cls === 1 ? 'mage' : h.cls === 2 ? 'archer' : h.cls === 3 ? 'necromancer' : 'warrior';
      const baseState = createSkillTreeState(cls, h.level ?? 1, h.classSkills, [], h.skillRespecs ?? 0);
      const treeState = h.skillPoints !== undefined ? { ...baseState, availablePoints: h.skillPoints } : baseState;
      const res = respecSkills(treeState, gold[0]);
      if (!res.ok) {
        refuse(sim, Why.Gold);
        return;
      }
      gold[0] -= res.cost;
      h.classSkills = { ...res.state.ranks };
      h.skillPoints = res.state.availablePoints;
      h.skillRespecs = res.state.respecCount;
      recalc(sim);
      emit(sim, Tfx.Trade, res.cost, 3);
      return;
    }
    case 'accept': {
      const offers = st.offers[cmd.town];
      if (v < 0 || v >= offers.length) return;
      if (st.quests.length >= MAX_QUESTS) {
        refuse(sim, Why.Busy);
        return;
      }
      const q = offers.splice(v, 1)[0];
      q.start = sim.tick;
      q.base = baseOf(sim, q);
      st.quests.push(q);
      return;
    }
    case 'temple_revive': {
      if (!st.fallenVeterans || st.fallenVeterans.length === 0) {
        refuse(sim, Why.None);
        return;
      }
      const vIdx = v >= 0 && v < st.fallenVeterans.length ? v : 0;
      const vet = st.fallenVeterans[vIdx];
      const tithe = templeResurrectionCost(vet.rank);
      if (gold[0] < tithe) {
        refuse(sim, Why.Gold);
        return;
      }

      gold[0] -= tithe;
      st.fallenVeterans.splice(vIdx, 1);
      vet.fallen = false;
      const mercRec = st.mercenaries?.find((rec) => rec.unitId === vet.unitId);
      if (mercRec) mercRec.fallen = false;

      // Resurrect unit at school / temple door
      if (vet.unitId >= 0 && sim.cb.hp.length > vet.unitId) {
        if (sim.cb.corp && sim.cb.stMask && sim.cb.alive) {
          revive(sim, vet.unitId);
        }
        sim.cb.hp[vet.unitId] = sim.cb.hpMax[vet.unitId];
        const door = rt.door[Role.School] ?? rt.centre[Role.School];
        if (door) {
          sim.x[vet.unitId] = sim.tx[vet.unitId] = sim.cb.px[vet.unitId] = Math.round((door[0] + 0.5) * FP);
          sim.y[vet.unitId] = sim.ty[vet.unitId] = sim.cb.py[vet.unitId] = Math.round((door[1] + 0.5) * FP);
        }
        sim.stop(vet.unitId);
        followHero(sim, vet.unitId);
        sim.cb.recount(sim.team);
      }
      if (sim.cb?.mod) recalc(sim);
      emit(sim, Tfx.Trade, tithe, 2);
      return;
    }
    case 'accept_bounty': {
      const townBounties = st.bounties?.[cmd.town];
      if (!townBounties || v < 0 || v >= townBounties.length) {
        refuse(sim, Why.None);
        return;
      }
      townBounties[v].accepted = true;
      return;
    }
    case 'claim_bounty': {
      const townBounties = st.bounties?.[cmd.town];
      if (!townBounties || v < 0 || v >= townBounties.length) {
        refuse(sim, Why.None);
        return;
      }
      const bounty = townBounties[v];
      if (bounty.claimed) {
        refuse(sim, Why.NoEffect);
        return;
      }
      if (!bounty.completed) {
        refuse(sim, Why.None);
        return;
      }
      gold[0] += bounty.rewardGold;
      const xpReward = bounty.act * 150;
      if (sim.cb?.hpMax && sim.cb?.manaMax && sim.cb?.mana) {
        addHeroXp(sim, xpReward);
      } else {
        h.xp = (h.xp ?? 0) + xpReward;
      }
      if (bounty.rewardRune) {
        const runeDef = ALL_RUNES.find((r) => r.name === bounty.rewardRune || runeShortName(r) === bounty.rewardRune);
        const runeId = itemId(runeDef ? runeDef.name : bounty.rewardRune);
        if (runeId >= 0 && h.inv.length < INV_MAX) {
          addItem(h, runeId);
        }
      }
      bounty.completed = true;
      bounty.claimed = true;
      emit(sim, Tfx.Paid, bounty.rewardGold, 0);
      if (sim.cb?.mod) recalc(sim);
      return;
    }
  }
}

// ---- shop ----

export function rollStock(sim: Sim, town: number, rng: Rng = sim.lootRng ?? sim.rng): void {
  const [baseLo, baseHi] = sim.towns[town].def.tiers ?? [1, 2];
  const diff = Math.max(0, Math.min(3, sim.hero ? sim.hero.diff : 1));

  let lo = baseLo;
  let hi = baseHi;
  if (diff === 1) {
    hi = baseHi + 1;
  } else if (diff >= 2) {
    lo = baseLo + 1;
    hi = baseHi + 2;
  }

  const forge = sim.town.forge ?? 0;
  if (forge) hi = Math.max(hi, Math.min(5, hi + forge));
  const shelf = Array<number>(SHELF).fill(-1);
  let k = 0;
  for (const name of ['Healing Draught', 'Mana Draught', 'Scroll of Town Portal']) {
    const id = itemId(name);
    if (id >= 0) shelf[k++] = id;
  }

  // Filter pool: unique artifacts are strictly non-purchasable and NEVER sold in shops!
  // Q150: class-restricted gear is only offered to the classes that can wear it.
  const cls = sim.hero?.cls;
  const pool: number[] = [];
  ITEMS.forEach((d, id) => {
    if (isUniqueItem(d) || !itemClassAllowed(d, cls)) return;
    if (d.tier >= lo && d.tier <= hi) pool.push(id);
  });

  if (pool.length === 0) {
    sim.town.stock[town] = shelf;
    return;
  }

  const byTier: Record<number, number[]> = {};
  for (let t = lo; t <= hi; t++) byTier[t] = [];
  const setPool: number[] = [];

  ITEMS.forEach((d, id) => {
    if (isUniqueItem(d) || !itemClassAllowed(d, cls)) return;
    if (isSetPiece(d) && d.tier >= lo && d.tier <= hi) setPool.push(id);
    if (d.tier >= lo && d.tier <= hi) {
      if (byTier[d.tier]) byTier[d.tier].push(id);
    }
  });

  // Keep the same total shelf size as before (16-24 slots): the third fixed slot (Town Portal scroll)
  // replaces one random gear slot instead of growing the list past the one-screen shop layout.
  const n = Math.min(SHELF, k + 13 + rng.int(9));
  while (k < n) {
    let chosenId = -1;
    const roll = rng.int(100);

    if (diff === 0) {
      // Easy (0): 90% common (tier 1) / 10% magic (tier 2)
      const targetTier = roll < 90 ? 1 : 2;
      const candidates = byTier[targetTier]?.length ? byTier[targetTier] : pool;
      chosenId = candidates[rng.int(candidates.length)];
    } else if (diff === 1) {
      // Normal (1): 65% common (tier 1) / 30% magic (tier 2) / 5% rare (tier 3)
      const targetTier = roll < 65 ? 1 : roll < 95 ? 2 : 3;
      const candidates = byTier[targetTier]?.length ? byTier[targetTier] : pool;
      chosenId = candidates[rng.int(candidates.length)];
    } else {
      // Hard (2): 40% common (tier 2) / 45% magic (tier 3) / 14% rare (tier 4) / 1% rare set piece opportunity
      if (roll === 99 && setPool.length > 0) {
        chosenId = setPool[rng.int(setPool.length)];
      } else {
        const targetTier = roll < 40 ? 2 : roll < 85 ? 3 : 4;
        const candidates = byTier[targetTier]?.length ? byTier[targetTier] : pool;
        chosenId = candidates[rng.int(candidates.length)];
      }
    }

    if (forge && chosenId >= 0) {
      // The forge reworks some wares one tier up (no extra draws without a forge, so old runs replay unchanged).
      const up = byTier[ITEMS[chosenId].tier + 1];
      if (up?.length && rng.int(100) < 30 * forge) chosenId = up[rng.int(up.length)];
    }

    // A vendor keeps some enchanted wares, as in D2: without them the only guaranteed way to
    // gear up (the shop) never carries a single point of resistance.
    if (chosenId >= 0) {
      const base = ITEMS[chosenId];
      if (base.kind === Ik.Gear) {
        const rareChance = diff >= 2 ? 8 : 5;
        const quality = rng.int(100) < rareChance ? 'rare' : rng.int(100) < 30 ? 'magic' : null;
        if (quality) {
          const def = rollMagicItem(base, base.tier, (m) => rng.int(m), quality);
          chosenId = sim.createItemInstance(chosenId, quality, def).id;
        }
      }
    }
    shelf[k++] = chosenId;
  }

  // Drop the previous visit's enchanted wares so repeated restocks do not pile up item instances.
  for (const id of sim.town.stock[town]) if (id >= DYNAMIC_ITEM_OFFSET) sim.destroyItemInstance(id);
  sim.town.stock[town] = shelf;
}

// ---- quests ----

function farPoint(sim: Sim, from: [number, number], min: number): [number, number] | null {
  for (let tries = 0; tries < 30; tries++) {
    const x = sim.rng.int(sim.map.w);
    const y = sim.rng.int(sim.map.h);
    if (isBlockedAt(sim.map, x, y)) continue;
    if (Math.hypot(x - from[0], y - from[1]) >= min) return [x, y];
  }
  return null;
}

/** Roll one offer of type `type`, or null when the map cannot support it now. */
export function makeQuest(sim: Sim, town: number, type: number): Quest | null {
  const rt = sim.towns[town];
  const home = rt.door[Role.Tavern] ?? rt.centre.find((c) => c) ?? [0, 0];
  const q: Quest = { type, town, reward: 0, a: 0, b: 0, base: 0, start: 0, ids: [], pts: [], prog: 0 };
  const foes: number[] = [];
  for (let u = 0; u < sim.count; u++) if (foe(sim, u)) foes.push(u);
  const pickFoe = (): number => foes[sim.rng.int(foes.length)];
  switch (type) {
    case QuestType.Slay: {
      if (!foes.length) return null;
      q.a = pickFoe();
      q.pts = [Math.floor(sim.x[q.a] / FP), Math.floor(sim.y[q.a] / FP)];
      q.reward = 40 + (sim.cb.hpMax[q.a] >> 1);
      break;
    }
    case QuestType.Cull: {
      if (!foes.length) return null;
      q.a = sim.cb.kind[pickFoe()];
      const left = foes.filter((u) => sim.cb.kind[u] === q.a).length;
      q.b = Math.min(left, 2 + sim.rng.int(3));
      q.reward = 25 * q.b;
      break;
    }
    case QuestType.Clear: {
      if (!foes.length) return null;
      const c = pickFoe();
      q.ids = foes.filter((u) => Math.abs(sim.x[u] - sim.x[c]) <= 5 * FP && Math.abs(sim.y[u] - sim.y[c]) <= 5 * FP).slice(0, 8);
      q.pts = [Math.floor(sim.x[c] / FP), Math.floor(sim.y[c] / FP)];
      q.reward = 30 + 20 * q.ids.length;
      break;
    }
    case QuestType.Hunt:
    case QuestType.Timed: {
      if (foes.length < 2) return null;
      q.a = Math.min(foes.length, type === QuestType.Hunt ? 4 + sim.rng.int(5) : 3 + sim.rng.int(3));
      if (type === QuestType.Timed) q.b = 90 * 25;
      q.reward = (type === QuestType.Hunt ? 15 : 30) * q.a;
      break;
    }
    case QuestType.Scout:
    case QuestType.Patrol:
    case QuestType.Guard: {
      const n = type === QuestType.Patrol ? 3 : 1;
      for (let k = 0; k < n; k++) {
        const p = farPoint(sim, home, type === QuestType.Guard ? 8 : 12);
        if (!p) return null;
        q.pts.push(...p);
      }
      if (type === QuestType.Guard) q.b = 30 * 25;
      q.reward = type === QuestType.Patrol ? 70 : type === QuestType.Guard ? 50 : 40;
      break;
    }
    case QuestType.Deliver: {
      const spots: [number, number, number][] = []; // x, y, town index (npc) or -1
      sim.towns.forEach((t, ti) => {
        for (const n of t.def.npcs ?? []) spots.push([n.x, n.y, ti]);
        if (ti !== town) for (const c of t.centre) if (c) spots.push([c[0], c[1] + 1, ti]);
      });
      const far = spots.filter(([x, y]) => Math.hypot(x - home[0], y - home[1]) >= 6);
      if (far.length) {
        const s = far[sim.rng.int(far.length)];
        q.pts = [s[0], s[1]];
      } else {
        const p = farPoint(sim, home, 12);
        if (!p) return null;
        q.pts = p;
      }
      q.reward = 35;
      break;
    }
    case QuestType.Fetch: {
      const [lo, baseHi] = rt.def.tiers ?? [1, 2];
      const forge = sim.town.forge ?? 0;
      const hi = forge ? Math.max(baseHi, Math.min(5, baseHi + forge)) : baseHi;
      const pool: number[] = [];
      ITEMS.forEach((d, id) => {
        // Economy audit: unlimited draughts are always on the shelf, so fetching one would
        // pay priceOf+30 for an item buyable at priceOf — an infinite buy→hand-in loop.
        // Cheap items are excluded too: with a sell-price-based reward below, only items
        // priced at 100+ keep the +30 premium below the buy→fetch loss.
        if (d.kind !== Ik.Learn && d.tier >= lo && d.tier <= hi && !isUnlimited(id) && priceOf(id) >= 100) pool.push(id);
      });
      if (!pool.length) return null;
      q.a = pool[sim.rng.int(pool.length)];
      // Reward is the sell price plus a fixed premium, never above the buy price: handing
      // in a shop-bought item always loses gold, handing in loot pays slightly over selling.
      q.reward = Math.min(250, sellPrice(q.a) + 30);
      break;
    }
    case QuestType.Wealth:
      q.a = 50 + 25 * sim.rng.int(4);
      q.reward = q.a >> 1;
      break;
    case QuestType.Gather:
      q.a = 2 + sim.rng.int(3);
      // 10/item stays below the cheapest buy→resell cycle (buy draught 30, sell back 15,
      // reward 10 = 25 recovered per 30 spent), so bought packs can no longer farm gold;
      // the reward is a bonus on top of keeping/selling looted items.
      q.reward = 10 * q.a;
      break;
    case QuestType.Practice: {
      const open = [0, 1, 2].filter((s) => sim.hero!.skill[s] < SKILL_MAX);
      if (!open.length) return null;
      q.a = open[sim.rng.int(open.length)];
      q.reward = 60;
      break;
    }
    default:
      return null;
  }
  return q;
}

function rollOffers(sim: Sim, town: number): void {
  const out: Quest[] = [];
  for (let tries = 0; tries < 12 && out.length < OFFERS; tries++) {
    const type = sim.rng.int(QUEST_TYPES);
    if (out.some((q) => q.type === type)) continue;
    const q = makeQuest(sim, town, type);
    if (q) out.push(q);
  }
  sim.town.offers[town] = out;
}

function baseOf(sim: Sim, q: Quest): number {
  switch (q.type) {
    case QuestType.Cull:
      return deadFoes(sim, q.a);
    case QuestType.Hunt:
    case QuestType.Timed:
      return deadFoes(sim, -1);
    case QuestType.Wealth:
      return sim.cb.gold[0];
    case QuestType.Gather:
      return packCount(sim);
    case QuestType.Practice:
      return sim.hero!.skill[q.a];
    default:
      return 0;
  }
}

function pay(sim: Sim, k: number): void {
  const q = sim.town.quests[k];
  sim.cb.gold[0] += q.reward;
  sim.town.paid += q.reward;
  sim.town.quests.splice(k, 1);
  emit(sim, Tfx.Paid, q.reward, q.type);
}

/** Fetch quests are handed in at their own tavern. */
function handIn(sim: Sim, town: number): void {
  const qs = sim.town.quests;
  for (let k = qs.length - 1; k >= 0; k--) {
    const q = qs[k];
    if (q.type !== QuestType.Fetch || q.town !== town) continue;
    if (!takeItem(sim.hero!, q.a)) continue;
    recalc(sim);
    pay(sim, k);
  }
}

/** Is quest `q` fulfilled now? May advance its progress. */
function fulfilled(sim: Sim, q: Quest): boolean {
  switch (q.type) {
    case QuestType.Slay:
      return sim.cb.hp[q.a] <= 0;
    case QuestType.Cull:
      return deadFoes(sim, q.a) - q.base >= q.b;
    case QuestType.Clear:
      return q.ids.every((u) => sim.cb.hp[u] <= 0);
    case QuestType.Hunt:
    case QuestType.Timed:
      return deadFoes(sim, -1) - q.base >= q.a;
    case QuestType.Scout:
    case QuestType.Deliver:
      return near(sim, q.pts[0], q.pts[1], 2);
    case QuestType.Patrol:
      if (near(sim, q.pts[q.prog * 2], q.pts[q.prog * 2 + 1], 2)) q.prog++;
      return q.prog >= 3;
    case QuestType.Wealth:
      return sim.cb.gold[0] - q.base >= q.a;
    case QuestType.Gather:
      return packCount(sim) - q.base >= q.a;
    case QuestType.Practice:
      return sim.hero!.skill[q.a] > q.base;
    case QuestType.Guard:
      if (near(sim, q.pts[0], q.pts[1], 3)) q.prog += CHECK_EVERY;
      return q.prog >= q.b;
    default:
      return false;
  }
}

/** Once a second: pay finished quests and drop expired ones. */
export function checkQuests(sim: Sim): void {
  const h = sim.hero;
  if (h === null || sim.cb.hp[h.id] <= 0 || sim.tick % CHECK_EVERY !== 12) return;
  const qs = sim.town.quests;
  for (let k = qs.length - 1; k >= 0; k--) {
    const q = qs[k];
    if (fulfilled(sim, q)) pay(sim, k);
    else if (q.type === QuestType.Timed && sim.tick - q.start > q.b) {
      qs.splice(k, 1);
      emit(sim, Tfx.Failed, 0, q.type);
    }
  }
}

export function hashTown(t: TownState, mix: (v: number) => void): void {
  mix(t.inside + 1);
  mix(t.paid);
  mix(t.forge ?? 0);
  mix(t.barracks ?? 0);
  for (const s of t.stock) for (const v of s) mix(v + 1);
  for (const q of [...t.offers.flat(), ...t.quests]) {
    mix(q.type);
    mix(q.town);
    mix(q.a);
    mix(q.b);
    mix(q.base);
    mix(q.start);
    mix(q.prog);
    mix(q.reward);
    for (const v of q.ids) mix(v);
    for (const v of q.pts) mix(v);
  }
  if (t.mercenaries?.length) {
    for (const m of t.mercenaries) {
      mix(m.unitId + 1);
      mix(m.kills);
      mix(m.missionsSurvived);
      mix(m.rank);
      mix(m.fallen ? 1 : 0);
      mix(m.charmItem + 1);
      mix(m.potionBelt[0] + 1);
      mix(m.potionBelt[1] + 1);
    }
  }
  if (t.fallenVeterans?.length) {
    for (const m of t.fallenVeterans) {
      mix(m.unitId + 1);
      mix(m.kills);
      mix(m.rank);
      mix(m.charmItem + 1);
      mix(m.potionBelt[0] + 1);
      mix(m.potionBelt[1] + 1);
    }
  }
  if (t.bounties?.length) {
    for (const list of t.bounties) {
      for (const b of list) {
        hashStr(mix, b.id);
        mix(b.act * 8 + (b.accepted ? 1 : 0) + (b.completed ? 2 : 0) + (b.claimed ? 4 : 0));
      }
    }
  }
}
