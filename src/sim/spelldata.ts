/** Spell types and status ids. The numbers live in public/data/spells.json, loaded once by data.ts before a game starts. */

/** Targeting kinds: a living enemy, a living friend, a ground point, an enemy plus its neighbours, the caster, a dead unit. */
export const Tk = { Foe: 0, Ally: 1, Ground: 2, Multi: 3, Self: 4, Corpse: 5 } as const;
/** Status effects. Timers and values live per unit in CombatState. */
export const St = { Bless: 0, Shield: 1, Haste: 2, Slow: 3, Poison: 4, Burn: 5, Stone: 6, Weaken: 7 } as const;
export const NST = 8;
export const CURSES = (1 << St.Slow) | (1 << St.Poison) | (1 << St.Burn) | (1 << St.Stone) | (1 << St.Weaken);

/** Schools match the damage kinds in combat.ts: 1 fire, 2 water, 3 air, 4 earth, 5 astral. */
export interface SpellDef {
  name: string;
  school: number;
  tk: number;
  cost: number;
  cd: number; // ticks (Balance A: Uint16, Meditation is 500 = 20s)
  reach: number; // tiles
  min: number;
  max: number;
  radius: number; // tiles, area and multi
  count: number; // targets of a multi spell
  heal: boolean;
  phys?: boolean; // physical damage (armor and block apply); school then only picks the icon
  cls: number; // hero classes that may learn it: 0 any, else bit 1<<cls (1 warrior, 2 mage, 4 archer, 8 necromancer)
  st: number; // status applied, or -1
  dur: number; // seconds
  val: number; // shield points, poison stacks added, burn damage per second, mana restored
}

const list: SpellDef[] = [];
/** Filled from spells.json by installData; the index is the spell id. */
export const SPELLS: readonly SpellDef[] = list;
export function setSpells(defs: readonly SpellDef[]): void {
  list.length = 0;
  list.push(...defs);
}

export const MAX_SPELLS = 96; // known spells are one bit each: ids 0-31 in `known`, 32-95 in two more words (`knownHi`)
export const KNOWN_HI = 2;
/** True when spell `sid` is set in the low word `lo` or in the high words `hi` starting at `o`. */
export function maskHas(lo: number, hi: ArrayLike<number> | undefined, o: number, sid: number): boolean {
  if (sid < 0) return false;
  if (sid < 32) return ((lo >>> sid) & 1) === 1;
  return hi !== undefined && sid < 32 + 32 * KNOWN_HI && ((hi[o + ((sid - 32) >>> 5)] >>> (sid & 31)) & 1) === 1;
}
export const ALL_SPELLS = 0xffffffff;
/** Spells a Mage/Shaman knows: Fire Bolt, Fireball, Frost Bolt, Healing, Stone Skin, Poison Cloud, Weaken, Resurrect. */
export const MAGE_SPELLS =
  (1 << 0) | (1 << 1) | (1 << 4) | (1 << 7) | (1 << 16) | (1 << 17) | (1 << 20) | (1 << 21);
export const CORPSE_TICKS = 1500; // a body can be raised or burst for 60 seconds
export const POISON_STACKS = 3;
