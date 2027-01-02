import {
  calculateBlockChance,
  calculateCrushingBlowDamage,
  calculateDeadlyStrike,
  calculateHitChance,
  calculateLeechAmount,
  calculateOpenWoundsDamage,
  combineCritChance,
  getFHRDurationTicks,
  getIASAttackCooldown,
  mitigateDamage,
  shouldTriggerFlinch,
} from './mechanics';
import { mercBondDamageMult } from './mercenary-bonds';
import { getSalvationResistBonus, isUnitUnderConviction, isUnitUnderThorns } from './auras';
import { FP, dir16, safeSlideTo } from './path';
import { isBlockedAt } from '../map';
import type { Sim } from './sim';
import { monsterFamilyById, monsterPaletteByTier } from './data';
import { rulesOf } from './difficulty';
import { calculateCalibratedResist, getDifficultyCalibration } from './balance';
import { ALL_SPELLS, KNOWN_HI, MAGE_SPELLS, NST, SPELLS, St, Tk } from './spelldata';
import { addStatus, autoCast, castSpell, clearAllStatuses, knows, spellHit, statusTick, validTarget } from './spells';
import { addHeroXp, derive, dropLoot, getMonsterRank, heroTick, heroUse, pickBag, respawnHero } from './hero';
import { PART_COUNT, PART_DMG, PART_WEIGHT, Slot, getItemDef, isTwoHandedRanged, kitCls } from './items';
import { computeHighGroundBonus } from './tactics';
import { SHIELD_BASH_SID, unitCanUseShield } from './shield-rule';
import { checkAndConsumeMercAutoPotion, createMercenaryRecord, registerMercenaryKill, warlordMercBonuses } from './mercs';
import { getSuperUniqueForUnit } from './super-uniques';
import { onAct1EnemySlain } from './traitor-merc';

export function hashStr(mix: (v: number) => void, s: string): void {
  mix(s.length);
  for (let i = 0; i < s.length; i++) mix(s.charCodeAt(i));
}

/** Per-unit stat bonuses (hero gear, attributes, skills), MODN entries per unit. Def and Abs count on every part; PDef and PAbs are four entries, one per body part. */
export const M = { Min: 0, Max: 1, Acc: 2, Def: 3, Abs: 4, Res: 5, Pow: 10, Regen: 11, PDef: 12, PAbs: 16 } as const;
export const MODN = 20;

/** One resolved blow or spell hit, for the debug overlay. Recorded only while `CombatState.log` is set; never part of sim state. */
export interface HitRec {
  tick: number;
  src: number; // attacker, or -1 (spell area, status, script)
  t: number;
  elem: number;
  part: number; // body part, or -1 for school damage
  chance: number; // percent to hit, 100 for school damage
  roll: number;
  raw: number; // damage rolled, after the head bonus
  cut: number; // absorbed or resisted
  dmg: number; // taken (after shields), -1 on a miss
}

/** Orders. Guard is the default stance. */
export const Ord = { Guard: 0, Move: 1, Attack: 2, Defend: 3, Cast: 4, Swarm: 5, Hold: 6, Retreat: 7, Still: 8, Pickup: 9 } as const;
export const Kind = { Warrior: 0, Archer: 1, Hero: 2, Mage: 3, Gnoll: 4, Golem: 5, Imp: 6 } as const;
/** Damage kinds: 0 physical, then the five schools. */
export const Elem = { Physical: 0, Fire: 1, Water: 2, Air: 3, Earth: 4, Astral: 5 } as const;

export interface KindDef {
  name: string;
  hp: number;
  mana: number;
  acc: number;
  def: number; // dodge, the same on every body part
  pdef: readonly [number, number, number, number]; // natural armour per part: head, torso, arms, legs
  pabs: readonly [number, number, number, number];
  res: readonly [number, number, number, number, number]; // percent: fire, water, air, earth, astral
  min: number;
  max: number;
  elem: number;
  reach: number; // fixed point
  ranged: boolean;
  cd: number; // ticks between attacks
  speed: number; // percent of base walking speed
  caster: boolean;
  known: number; // bit mask of spell ids
  auto: number; // default autocast: spell id + 1, or 0
}

const MELEE = Math.round(0.95 * FP);
const T = FP; // one tile
export const DEFS: readonly KindDef[] = [
  { name: 'Warrior', hp: 60, mana: 0, acc: 8, def: 4, pdef: [2, 3, 1, 1], pabs: [2, 3, 1, 1], res: [0, 0, 0, 0, 0], min: 6, max: 10, elem: 0, reach: MELEE, ranged: false, cd: 20, speed: 100, caster: false, known: 0, auto: 0 },
  { name: 'Archer', hp: 40, mana: 0, acc: 9, def: 2, pdef: [1, 1, 1, 1], pabs: [0, 0, 0, 0], res: [0, 0, 0, 0, 0], min: 5, max: 8, elem: 0, reach: 7 * T, ranged: true, cd: 30, speed: 100, caster: false, known: 0, auto: 0 },
  { name: 'Hero', hp: 140, mana: 100, acc: 11, def: 6, pdef: [3, 4, 2, 2], pabs: [3, 4, 2, 2], res: [20, 10, 10, 10, 10], min: 9, max: 14, elem: 0, reach: MELEE, ranged: false, cd: 18, speed: 105, caster: true, known: ALL_SPELLS, auto: 0 },
  { name: 'Mage', hp: 35, mana: 70, acc: 8, def: 2, pdef: [0, 0, 0, 0], pabs: [0, 0, 0, 0], res: [10, 10, 10, 10, 30], min: 7, max: 11, elem: Elem.Water, reach: 6 * T, ranged: true, cd: 40, speed: 100, caster: true, known: MAGE_SPELLS, auto: 0 },
  { name: 'Gnoll', hp: 45, mana: 0, acc: 6, def: 3, pdef: [1, 1, 1, 1], pabs: [1, 2, 0, 0], res: [-25, 0, 0, 0, 0], min: 4, max: 8, elem: 0, reach: MELEE, ranged: false, cd: 25, speed: 100, caster: false, known: 0, auto: 0 },
  { name: 'Golem', hp: 130, mana: 0, acc: 7, def: 7, pdef: [3, 4, 2, 2], pabs: [5, 6, 4, 4], res: [20, 0, 30, 60, 0], min: 10, max: 16, elem: 0, reach: MELEE, ranged: false, cd: 32, speed: 70, caster: false, known: 0, auto: 0 },
  { name: 'Imp', hp: 30, mana: 30, acc: 7, def: 5, pdef: [0, 0, 0, 0], pabs: [0, 0, 0, 0], res: [80, -30, 0, 0, 0], min: 6, max: 9, elem: Elem.Fire, reach: 6 * T, ranged: true, cd: 35, speed: 110, caster: true, known: 1 << 3, auto: 4 },
];
const AGGRO = 7 * T;
const SWARM_SIGHT = 14 * T;
const ATTACK_SIGHT = 8 * T;
const LEASH = 10 * T;
const DEFEND_SIGHT = 6 * T;
const DEFEND_LEASH = 8 * T;
const FOLLOW = 3 * T;
const NEAR_POST = Math.round(1.5 * T);
const MAXP = 256;
export const MAXS = 128;
const MAXB = 64;
const PSPEED = Math.round((9 * FP) / 25);
const PROJ_SCAN = 4; // monsters and allies look for a new target every 4th tick

export interface Fx {
  /** 0 hit, 1 miss, 2 death, 3 gold, 4 no mana, 5 area ring (v = radius x10 tiles), 6 spare, 7 heal, 8 status (v = id, +16 when it ends), 9 cast (v = spell), 10 corpse event (v: 0 burst, 1 raised, 2 mana), 11 blocked, 12 melee/bow swing, 13 boss trophy (v = unit id, el = 1 if super-unique) */
  type: number;
  x: number; // fixed point
  y: number;
  v: number;
  el: number;
}

export interface CombatSnap {
  kind?: Uint8Array;
  tier?: Uint8Array;
  family?: string[];
  bossMods?: string[][];
  hp: Int16Array;
  mana: Int16Array;
  ord: Uint8Array;
  tgt: Int32Array;
  aux: Int32Array;
  px: Int32Array;
  py: Int32Array;
  cd: Uint16Array;
  pAlive: Uint8Array;
  pX: Int32Array;
  pY: Int32Array;
  pT: Int32Array;
  pMin: Int16Array;
  pMax: Int16Array;
  pEl: Uint8Array;
  pAcc: Int8Array;
  sX: Int32Array;
  sY: Int32Array;
  sG: Int32Array;
  gold: Int32Array;
  pS: Uint8Array;
  pSrc: Int32Array;
  stMask: Uint16Array;
  stT: Int16Array;
  stV: Int16Array;
  corp: Int16Array;
  auto: Uint8Array;
  pPow: Int16Array;
  known: Uint32Array;
  knownHi?: Uint32Array; // absent in saves made before spell ids passed 31
  manaMax: Int16Array;
  hpMax: Int16Array;
  mod: Int16Array;
  bX: Int32Array;
  bY: Int32Array;
  bI: Int32Array;
}

/** All combat state: structure of arrays, no objects, so it snapshots and hashes cheaply. */
export class CombatState {
  readonly kind: Uint8Array;
  readonly tier: Uint8Array;
  readonly family: readonly string[];
  readonly bossMods: readonly (readonly string[])[];
  hpMax: Int16Array;
  hp: Int16Array;
  manaMax: Int16Array;
  known: Uint32Array; // spell ids 0-31 known, one bit each
  knownHi: Uint32Array; // ids 32-95, KNOWN_HI words per unit
  mod: Int16Array; // stat bonuses, see M
  pPow = new Int16Array(MAXP).fill(100); // spell power percent carried by a spell projectile
  bX = new Int32Array(MAXB); // item bags: position and item id + 1 (0 = free slot)
  bY = new Int32Array(MAXB);
  bI = new Int32Array(MAXB);
  mana: Int16Array;
  ord: Uint8Array;
  tgt: Int32Array;
  aux: Int32Array; // Defend: ward id; Pickup: sack index; Attack: 1 when the target is locked
  px: Int32Array; // post or goal point (fixed point)
  py: Int32Array;
  cd: Uint16Array;
  pAlive = new Uint8Array(MAXP);
  pX = new Int32Array(MAXP);
  pY = new Int32Array(MAXP);
  pT = new Int32Array(MAXP).fill(-1);
  pMin = new Int16Array(MAXP);
  pMax = new Int16Array(MAXP);
  pEl = new Uint8Array(MAXP);
  pAcc = new Int8Array(MAXP);
  pS = new Uint8Array(MAXP); // spell id + 1 carried by the projectile, 0 for a plain attack
  pSrc = new Int32Array(MAXP).fill(-1); // who shot it
  stMask: Uint16Array; // bit per active status; a unit with 0 costs nothing per tick
  stT: Int16Array; // ticks left, NST slots per unit
  stV: Int16Array; // shield points, poison stacks, burn damage
  corp: Int16Array; // ticks a dead unit's body can still be targeted
  auto: Uint8Array; // autocast spell id + 1, or 0
  sX = new Int32Array(MAXS);
  sY = new Int32Array(MAXS);
  sG = new Int32Array(MAXS); // gold in the sack; 0 = free slot
  gold = new Int32Array(4);
  alive = new Int32Array(4);
  /** Visual events for the renderer; not part of sim state. */
  fx: Fx[] = [];
  private readonly fxPool: Fx[] = Array.from({ length: 160 }, () => ({ type: 0, x: 0, y: 0, v: 0, el: 0 }));
  fxPeak = 0;
  fxDropped = 0;
  recordFx = false;
  /** Hit log for the debug overlay (newest last, at most LOG_MAX); null when off, so it costs nothing in play. */
  log: HitRec[] | null = null;

  constructor(
    readonly count: number,
    kinds: readonly number[],
    team: Uint8Array,
    hpMul: number,
    tiers?: readonly number[],
    families?: readonly string[],
    bossMods?: readonly (readonly string[])[],
  ) {
    this.kind = Uint8Array.from(kinds);
    this.tier = tiers ? Uint8Array.from(tiers) : new Uint8Array(count).fill(1);
    this.family = families ? families.slice() : Array<string>(count).fill('');
    this.bossMods = bossMods ? bossMods.map((m) => m.slice()) : Array.from({ length: count }, () => []);
    this.hpMax = new Int16Array(count);
    this.mod = new Int16Array(count * MODN);
    for (let i = 0; i < count; i++) {
      const fam = this.family[i] ? monsterFamilyById(this.family[i]) : undefined;
      if (fam || this.tier[i] > 1) {
        const pal = monsterPaletteByTier(this.tier[i]);
        const hpMult = pal?.hpMult ?? 1;
        const dmgMult = pal?.dmgMult ?? 1;
        const baseHp = fam ? fam.baseHp : DEFS[this.kind[i]].hp;
        this.hpMax[i] = Math.min(32000, Math.round(baseHp * hpMult * hpMul));
        const baseMin = fam ? fam.baseMin : DEFS[this.kind[i]].min;
        const baseMax = fam ? fam.baseMax : DEFS[this.kind[i]].max;
        this.mod[i * MODN + M.Min] = Math.round(baseMin * dmgMult) - DEFS[this.kind[i]].min;
        this.mod[i * MODN + M.Max] = Math.round(baseMax * dmgMult) - DEFS[this.kind[i]].max;
      } else {
        this.hpMax[i] = Math.min(32000, DEFS[this.kind[i]].hp * hpMul);
      }
      const bmods = this.bossMods[i];
      if (bmods.length > 0) {
        const mo = i * MODN;
        for (const bm of bmods) {
          switch (bm) {
            case 'fire_enchanted':
              this.mod[mo + M.Min] += 4;
              this.mod[mo + M.Max] += 6;
              this.mod[mo + M.Res + 0] += 50;
              this.hpMax[i] = Math.min(32000, Math.round(this.hpMax[i] * 1.15));
              break;
            case 'cold_enchanted':
              this.mod[mo + M.Min] += 3;
              this.mod[mo + M.Max] += 5;
              this.mod[mo + M.Res + 1] += 50;
              this.hpMax[i] = Math.min(32000, Math.round(this.hpMax[i] * 1.15));
              break;
            case 'extra_fast':
              this.mod[mo + M.Acc] += 3;
              this.mod[mo + M.Def] += 3;
              this.hpMax[i] = Math.min(32000, Math.round(this.hpMax[i] * 1.1));
              break;
            case 'stone_skin':
              this.mod[mo + M.Def] += 4;
              this.mod[mo + M.Abs] += 3;
              this.hpMax[i] = Math.min(32000, Math.round(this.hpMax[i] * 1.25));
              break;
            case 'magic_resistant':
              for (let r = 0; r < 5; r++) this.mod[mo + M.Res + r] += 30;
              this.hpMax[i] = Math.min(32000, Math.round(this.hpMax[i] * 1.15));
              break;
            case 'spectral_hit':
              this.mod[mo + M.Acc] += 5;
              this.mod[mo + M.Min] += 3;
              this.mod[mo + M.Max] += 5;
              this.mod[mo + M.Res + 4] += 40;
              break;
            case 'blessed_aura':
              this.mod[mo + M.Min] += 4;
              this.mod[mo + M.Max] += 4;
              this.mod[mo + M.Def] += 2;
              this.mod[mo + M.Regen] += 2;
              break;
            case 'boss':
              // Rank marker with real weight: a story boss out-hits and out-lasts any elite pack.
              this.mod[mo + M.Min] += 5;
              this.mod[mo + M.Max] += 8;
              this.mod[mo + M.Def] += 4;
              this.mod[mo + M.Abs] += 4;
              this.hpMax[i] = Math.min(32000, Math.round(this.hpMax[i] * 1.8));
              break;
          }
        }
      }
    }
    this.hp = this.hpMax.slice();
    this.mana = new Int16Array(count);
    for (let i = 0; i < count; i++) this.mana[i] = DEFS[this.kind[i]].mana;
    this.manaMax = this.mana.slice();
    this.known = new Uint32Array(count);
    for (let i = 0; i < count; i++) this.known[i] = DEFS[this.kind[i]].known;
    this.knownHi = new Uint32Array(count * KNOWN_HI);
    this.ord = new Uint8Array(count);
    this.tgt = new Int32Array(count).fill(-1);
    this.aux = new Int32Array(count);
    this.px = new Int32Array(count);
    this.py = new Int32Array(count);
    this.cd = new Uint16Array(count);
    this.stMask = new Uint16Array(count);
    this.stT = new Int16Array(count * NST);
    this.stV = new Int16Array(count * NST);
    this.corp = new Int16Array(count);
    this.auto = new Uint8Array(count);
    for (let i = 0; i < count; i++) this.auto[i] = DEFS[this.kind[i]].auto;
    this.recount(team);
  }

  recount(team: Uint8Array): void {
    this.alive.fill(0);
    for (let i = 0; i < this.count; i++) if (this.hp[i] > 0) this.alive[team[i] & 3]++;
  }

  emit(type: number, x: number, y: number, v: number, el: number): void {
    if (!this.recordFx) return;
    const len = this.fx.length;
    if (len >= 160) {
      this.fxDropped++;
      return;
    }
    const slot = this.fxPool[len];
    slot.type = type;
    slot.x = x;
    slot.y = y;
    slot.v = v;
    slot.el = el;
    this.fx.push(slot);
    if (len + 1 > this.fxPeak) this.fxPeak = len + 1;
  }

  hashInto(mix: (v: number) => void): void {
    for (let i = 0; i < this.count; i++) {
      mix(this.kind[i]);
      mix(this.tier[i]);
      hashStr(mix, this.family[i] ?? '');
      const bmods = this.bossMods[i];
      mix(bmods ? bmods.length : 0);
      if (bmods) for (const bm of bmods) hashStr(mix, bm);
      mix(this.hp[i]);
      mix(this.mana[i]);
      mix(this.ord[i]);
      mix(this.tgt[i]);
      mix(this.aux[i]);
      mix(this.px[i]);
      mix(this.py[i]);
      mix(this.cd[i]);
      mix(this.corp[i]);
      mix(this.auto[i]);
      mix(this.hpMax[i]);
      mix(this.manaMax[i]);
      mix(this.known[i]);
      for (let w = 0; w < KNOWN_HI; w++) if (this.knownHi[i * KNOWN_HI + w]) mix(this.knownHi[i * KNOWN_HI + w] + w * 7919); // zero keeps older hashes unchanged
      const mo = i * MODN;
      for (let m = 0; m < MODN; m++) {
        const mv = this.mod[mo + m];
        if (mv) mix(mv + m * 7907);
      }
      const m = this.stMask[i];
      if (m) {
        mix(m);
        for (let s = 0; s < NST; s++) if (m & (1 << s)) mix(this.stT[i * NST + s] * 31 + this.stV[i * NST + s]);
      }
    }
    for (let p = 0; p < MAXP; p++) {
      if (!this.pAlive[p]) continue;
      mix(p);
      mix(this.pX[p]);
      mix(this.pY[p]);
      mix(this.pT[p]);
      mix(this.pS[p]);
      mix(this.pPow[p]);
      mix(this.pMin[p]);
      mix(this.pMax[p]);
      mix(this.pEl[p]);
      mix(this.pAcc[p]);
      mix(this.pSrc[p]);
    }
    for (let s = 0; s < MAXS; s++) {
      if (!this.sG[s]) continue;
      mix(this.sG[s] + s * 977);
      mix(this.sX[s]);
      mix(this.sY[s]);
    }
    for (let b = 0; b < MAXB; b++) {
      if (!this.bI[b]) continue;
      mix(this.bI[b] + b * 983);
      mix(this.bX[b]);
      mix(this.bY[b]);
    }
    mix(this.gold[0]);
    mix(this.gold[1]);
    mix(this.gold[2]);
    mix(this.gold[3]);
  }

  snapshot(): CombatSnap {
    return {
      kind: this.kind.slice(), tier: this.tier.slice(), family: this.family.slice(), bossMods: this.bossMods.map((m) => m.slice()),
      hp: this.hp.slice(), mana: this.mana.slice(), ord: this.ord.slice(), tgt: this.tgt.slice(), aux: this.aux.slice(),
      px: this.px.slice(), py: this.py.slice(), cd: this.cd.slice(),
      pAlive: this.pAlive.slice(), pX: this.pX.slice(), pY: this.pY.slice(), pT: this.pT.slice(),
      pMin: this.pMin.slice(), pMax: this.pMax.slice(), pEl: this.pEl.slice(), pAcc: this.pAcc.slice(),
      sX: this.sX.slice(), sY: this.sY.slice(), sG: this.sG.slice(), gold: this.gold.slice(),
      pS: this.pS.slice(), pSrc: this.pSrc.slice(), stMask: this.stMask.slice(), stT: this.stT.slice(), stV: this.stV.slice(), corp: this.corp.slice(), auto: this.auto.slice(),
      pPow: this.pPow.slice(), known: this.known.slice(), knownHi: this.knownHi.slice(), manaMax: this.manaMax.slice(), hpMax: this.hpMax.slice(), mod: this.mod.slice(),
      bX: this.bX.slice(), bY: this.bY.slice(), bI: this.bI.slice(),
    };
  }

  restore(s: CombatSnap, team: Uint8Array): void {
    if (s.kind) (this.kind as Uint8Array).set(s.kind);
    if (s.tier) (this.tier as Uint8Array).set(s.tier);
    if (s.family) (this.family as string[]).splice(0, this.family.length, ...s.family);
    if (s.bossMods) (this.bossMods as string[][]).splice(0, this.bossMods.length, ...s.bossMods.map((m) => m.slice()));
    this.hp = s.hp.slice(); this.mana = s.mana.slice(); this.ord = s.ord.slice(); this.tgt = s.tgt.slice(); this.aux = s.aux.slice();
    this.px = s.px.slice(); this.py = s.py.slice(); this.cd = s.cd.slice();
    this.pAlive = s.pAlive.slice(); this.pX = s.pX.slice(); this.pY = s.pY.slice(); this.pT = s.pT.slice();
    this.pMin = s.pMin.slice(); this.pMax = s.pMax.slice(); this.pEl = s.pEl.slice(); this.pAcc = s.pAcc.slice();
    this.sX = s.sX.slice(); this.sY = s.sY.slice(); this.sG = s.sG.slice(); this.gold = s.gold.slice();
    this.pS = s.pS.slice(); this.pSrc = s.pSrc.slice(); this.stMask = s.stMask.slice(); this.stT = s.stT.slice(); this.stV = s.stV.slice(); this.corp = s.corp.slice(); this.auto = s.auto.slice();
    this.pPow = s.pPow.slice(); this.known = s.known.slice(); this.knownHi = s.knownHi ? s.knownHi.slice() : new Uint32Array(s.known.length * KNOWN_HI); this.manaMax = s.manaMax.slice(); this.hpMax = s.hpMax.slice(); this.mod = s.mod.slice();
    this.bX = s.bX.slice(); this.bY = s.bY.slice(); this.bI = s.bI.slice();
    this.recount(team);
  }
}

// ---- helpers ----

function dist(sim: Sim, i: number, x: number, y: number): number {
  const dx = sim.x[i] - x;
  const dy = sim.y[i] - y;
  return Math.sqrt(dx * dx + dy * dy);
}

function valid(sim: Sim, t: number): boolean {
  return t >= 0 && t < sim.count && sim.cb.hp[t] > 0;
}

/** Nearest living enemy within `range` of unit i (and within `leash` of the point cx, cy when leash > 0), or -1. */
export function enemyNear(sim: Sim, i: number, range: number, cx: number, cy: number, leash: number): number {
  const { w, h } = sim.map;
  const cs = sim.cellStart;
  const ce = sim.cellEnd;
  const ci = sim.cellItems;
  const rc = sim.spatialHash.rowCount;
  const sx = sim.x;
  const sy = sim.y;
  const teams = sim.team;
  const peace = sim.peace;
  const x = sx[i];
  const y = sy[i];
  const me = teams[i];
  const peaceOff = me * 4;
  const r = Math.ceil(range / FP);
  const tx = x >> 8;
  const ty = y >> 8;
  const hp = sim.cb.hp;
  let best = -1;
  let bd = range * range + 1;
  let bw = 1 << 30; // armour score of the best pick; only foes on hard hunt the weakest armour
  const hunt = me !== 0 && rulesOf(sim).hunt;
  const l2 = leash * leash;
  const maxR2 = range * range;
  const hasLeash = leash > 0;

  if (hunt) {
    const gy0 = Math.max(0, ty - r);
    const gy1 = Math.min(h - 1, ty + r);
    const gx0 = Math.max(0, tx - r);
    const gx1 = Math.min(w - 1, tx + r);
    for (let gy = gy0; gy <= gy1; gy++) {
      if (rc[gy] === 0) continue;
      const row = gy * w;
      for (let gx = gx0; gx <= gx1; gx++) {
        const c = row + gx;
        const end = ce[c];
        for (let q = cs[c]; q < end; q++) {
          const j = ci[q];
          const tj = teams[j];
          if (tj === me || hp[j] <= 0 || peace[peaceOff + tj]) continue;
          const dx = sx[j] - x;
          const dy = sy[j] - y;
          const d2 = dx * dx + dy * dy;
          if (d2 > maxR2) continue;
          if (hasLeash) {
            const lx = sx[j] - cx;
            const ly = sy[j] - cy;
            if (lx * lx + ly * ly > l2) continue;
          }
          const arm = partAbs(sim, j, 0) + partAbs(sim, j, 1);
          if (arm > bw || (arm === bw && (d2 > bd || (d2 === bd && j > best && best >= 0)))) continue;
          bw = arm;
          bd = d2;
          best = j;
        }
      }
    }
    return best;
  }

  for (let ring = 0; ring <= r; ring++) {
    if (best >= 0 && ring > 1) {
      const minD = (ring - 1) * FP;
      if (minD * minD > bd) break;
    }
    if (ring === 0) {
      if (tx >= 0 && tx < w && ty >= 0 && ty < h) {
        const c = ty * w + tx;
        const end = ce[c];
        for (let q = cs[c]; q < end; q++) {
          const j = ci[q];
          const tj = teams[j];
          if (tj === me || hp[j] <= 0 || peace[peaceOff + tj]) continue;
          const dx = sx[j] - x;
          const dy = sy[j] - y;
          const d2 = dx * dx + dy * dy;
          if (d2 > maxR2) continue;
          if (hasLeash) {
            const lx = sx[j] - cx;
            const ly = sy[j] - cy;
            if (lx * lx + ly * ly > l2) continue;
          }
          if (d2 > bd || (d2 === bd && j > best && best >= 0)) continue;
          bd = d2;
          best = j;
        }
      }
      continue;
    }
    const yTop = ty - ring;
    const yBot = ty + ring;
    const xL = Math.max(0, tx - ring);
    const xR = Math.min(w - 1, tx + ring);
    if (yTop >= 0 && yTop < h && rc[yTop] > 0) {
      const row = yTop * w;
      for (let gx = xL; gx <= xR; gx++) {
        const c = row + gx;
        const end = ce[c];
        for (let q = cs[c]; q < end; q++) {
          const j = ci[q];
          const tj = teams[j];
          if (tj === me || hp[j] <= 0 || peace[peaceOff + tj]) continue;
          const dx = sx[j] - x;
          const dy = sy[j] - y;
          const d2 = dx * dx + dy * dy;
          if (d2 > maxR2) continue;
          if (hasLeash) {
            const lx = sx[j] - cx;
            const ly = sy[j] - cy;
            if (lx * lx + ly * ly > l2) continue;
          }
          if (d2 > bd || (d2 === bd && j > best && best >= 0)) continue;
          bd = d2;
          best = j;
        }
      }
    }
    if (yBot >= 0 && yBot < h && rc[yBot] > 0) {
      const row = yBot * w;
      for (let gx = xL; gx <= xR; gx++) {
        const c = row + gx;
        const end = ce[c];
        for (let q = cs[c]; q < end; q++) {
          const j = ci[q];
          const tj = teams[j];
          if (tj === me || hp[j] <= 0 || peace[peaceOff + tj]) continue;
          const dx = sx[j] - x;
          const dy = sy[j] - y;
          const d2 = dx * dx + dy * dy;
          if (d2 > maxR2) continue;
          if (hasLeash) {
            const lx = sx[j] - cx;
            const ly = sy[j] - cy;
            if (lx * lx + ly * ly > l2) continue;
          }
          if (d2 > bd || (d2 === bd && j > best && best >= 0)) continue;
          bd = d2;
          best = j;
        }
      }
    }
    const yMid0 = Math.max(0, yTop + 1);
    const yMid1 = Math.min(h - 1, yBot - 1);
    const xLeftCol = tx - ring;
    if (xLeftCol >= 0 && xLeftCol < w) {
      for (let gy = yMid0; gy <= yMid1; gy++) {
        if (rc[gy] === 0) continue;
        const c = gy * w + xLeftCol;
        const end = ce[c];
        for (let q = cs[c]; q < end; q++) {
          const j = ci[q];
          const tj = teams[j];
          if (tj === me || hp[j] <= 0 || peace[peaceOff + tj]) continue;
          const dx = sx[j] - x;
          const dy = sy[j] - y;
          const d2 = dx * dx + dy * dy;
          if (d2 > maxR2) continue;
          if (hasLeash) {
            const lx = sx[j] - cx;
            const ly = sy[j] - cy;
            if (lx * lx + ly * ly > l2) continue;
          }
          if (d2 > bd || (d2 === bd && j > best && best >= 0)) continue;
          bd = d2;
          best = j;
        }
      }
    }
    const xRightCol = tx + ring;
    if (xRightCol >= 0 && xRightCol < w) {
      for (let gy = yMid0; gy <= yMid1; gy++) {
        if (rc[gy] === 0) continue;
        const c = gy * w + xRightCol;
        const end = ce[c];
        for (let q = cs[c]; q < end; q++) {
          const j = ci[q];
          const tj = teams[j];
          if (tj === me || hp[j] <= 0 || peace[peaceOff + tj]) continue;
          const dx = sx[j] - x;
          const dy = sy[j] - y;
          const d2 = dx * dx + dy * dy;
          if (d2 > maxR2) continue;
          if (hasLeash) {
            const lx = sx[j] - cx;
            const ly = sy[j] - cy;
            if (lx * lx + ly * ly > l2) continue;
          }
          if (d2 > bd || (d2 === bd && j > best && best >= 0)) continue;
          bd = d2;
          best = j;
        }
      }
    }
  }
  return best;
}

export function nearestSack(sim: Sim, x: number, y: number, maxDist: number): number {
  const cb = sim.cb;
  let best = -1;
  let bd = maxDist * maxDist;
  for (let s = 0; s < MAXS; s++) {
    if (!cb.sG[s]) continue;
    const d2 = (cb.sX[s] - x) ** 2 + (cb.sY[s] - y) ** 2;
    if (d2 <= bd) {
      bd = d2;
      best = s;
    }
  }
  return best;
}

/** Nearest loot within maxDist of a fixed-point point: a gold sack gives its index, an item bag gives MAXS + index; -1 when none. */
export function nearestLoot(sim: Sim, x: number, y: number, maxDist: number): number {
  const cb = sim.cb;
  const s = nearestSack(sim, x, y, maxDist);
  let best = -1;
  let bd = maxDist * maxDist;
  if (s >= 0) bd = (cb.sX[s] - x) ** 2 + (cb.sY[s] - y) ** 2;
  for (let b = 0; b < MAXB; b++) {
    if (!cb.bI[b]) continue;
    const d2 = (cb.bX[b] - x) ** 2 + (cb.bY[b] - y) ** 2;
    if (d2 <= bd && (s < 0 || d2 < bd)) {
      bd = d2;
      best = b;
    }
  }
  return best >= 0 ? MAXS + best : s;
}

export function lootPos(sim: Sim, code: number): [number, number] {
  const cb = sim.cb;
  return code >= MAXS ? [cb.bX[code - MAXS], cb.bY[code - MAXS]] : [cb.sX[code], cb.sY[code]];
}

export function toGuard(sim: Sim, i: number): void {
  const cb = sim.cb;
  cb.ord[i] = Ord.Guard;
  cb.tgt[i] = -1;
  cb.aux[i] = 0;
  cb.px[i] = sim.x[i];
  cb.py[i] = sim.y[i];
  if (sim.moving[i]) sim.stop(i);
}

// ---- damage ----

/** Shield block for the hero: base by shield tier, scaled by agility (as dex) and level; one roll on the sim rng. */
function heroBlocks(sim: Sim): boolean {
  const h = sim.hero!;
  const sid = h.eq[Slot.Shield];
  if (sid < 0) return false;
  const d = getItemDef(sid);
  if (!d) return false;
  const agi = h.attr[1];
  const baseChance = calculateBlockChance(20 + d.tier * 8, 0, agi * 3 + 12, h.level ?? 1, h.running === true && sim.moving[h.id] !== 0);
  const chance = Math.min(95, baseChance + (derive(h).blockPct ?? 0));
  return chance > 0 && sim.rng.int(100) < chance;
}

const AR_SCALE = 10;
/** Level used by the hit formula: the hero's own level, foes by tier above the hero's level. */
function unitLevel(sim: Sim, i: number): number {
  const hl = sim.hero?.level ?? 1;
  if (i < 0) return hl;
  if (sim.hero !== null && i === sim.hero.id) return hl;
  return hl + (sim.team[i] === 0 ? 0 : Math.min(3, sim.cb.tier[i]));
}

/** Defence of unit i on body part k: dodge plus the armour on that part. */
export function partDef(sim: Sim, i: number, k: number): number {
  const mo = i * MODN;
  return DEFS[sim.cb.kind[i]].def + sim.cb.mod[mo + M.Def] + DEFS[sim.cb.kind[i]].pdef[k] + sim.cb.mod[mo + M.PDef + k];
}

/** Absorption of unit i on body part k. */
export function partAbs(sim: Sim, i: number, k: number): number {
  const mo = i * MODN;
  return sim.cb.mod[mo + M.Abs] + DEFS[sim.cb.kind[i]].pabs[k] + sim.cb.mod[mo + M.PAbs + k];
}

/** Which body part a roll in 0..99 lands on. */
export function partOf(roll: number): number {
  for (let k = 0; k < PART_COUNT - 1; k++) {
    if (roll < PART_WEIGHT[k]) return k;
    roll -= PART_WEIGHT[k];
  }
  return PART_COUNT - 1;
}

const LOG_MAX = 200;
function logHit(sim: Sim, src: number, t: number, elem: number, part: number, chance: number, roll: number, raw: number, cut: number, dmg: number): void {
  const log = sim.cb.log!;
  if (log.length >= LOG_MAX) log.shift();
  log.push({ tick: sim.tick, src, t, elem, part, chance, roll, raw, cut, dmg });
}

/**
 * Resolve one attack or spell on `t`. A physical blow lands on a body part (head, torso, arms, legs), rolls to hit
 * against that part's defence and loses that part's absorption; the head takes half again. Schools cannot miss but are
 * scaled by resistance.
 */
export function strike(sim: Sim, t: number, min: number, max: number, elem: number, acc: number, src = -1, depth = 0): void {
  if (depth >= 4) return;
  const cb = sim.cb;
  if (cb.hp[t] <= 0) return;
  const d = DEFS[cb.kind[t]];
  const mo = t * MODN;
  let dmg = min + sim.rng.int(max - min + 1);
  let part = -1;
  let chance = 100;
  let roll = 0;
  let raw = dmg;
  const isHeroSrc = src >= 0 && sim.hero !== null && src === sim.hero.id;
  const srcHeroDeriv = isHeroSrc ? derive(sim.hero!) : null;
  const isAllySrc = src >= 0 && !isHeroSrc && sim.team[src] === 0;
  const mercBonus = isAllySrc ? warlordMercBonuses(sim.hero) : null;
  if (isAllySrc) {
    // Q33: friends within 3 tiles deal +5% damage; forced rivals within 3 tiles deal -5%
    const bondMult = mercBondDamageMult(sim, src);
    if (bondMult !== 1) {
      dmg = Math.max(1, Math.round(dmg * bondMult));
      raw = dmg;
    }
  }
  const isHeroTgt = sim.hero !== null && t === sim.hero.id;
  const tgtHeroDeriv = isHeroTgt ? derive(sim.hero!) : null;
  if (elem === Elem.Physical) {
    part = partOf(sim.rng.int(100));
    const dfn = Math.max(0, partDef(sim, t, part) - (srcHeroDeriv?.armorPen ?? 0));
    // Reference-checked formula on an AR/Def scale (stat points x AR_SCALE); equal stats and levels give about 70%, as before.
    const aLvl = unitLevel(sim, src);
    const dLvl = unitLevel(sim, t);
    let hgAccMult = 1.0;
    let hgCritBonus = 0;
    if (src >= 0 && sim.map?.height) {
      const hg = computeHighGroundBonus(sim.map, sim.x[src] / FP, sim.y[src] / FP, sim.x[t] / FP, sim.y[t] / FP);
      hgAccMult = hg.accuracyMult;
      hgCritBonus = hg.critBonusPct;
    }
    // Reference formula exactly as in mechanics.ts: no hidden multiplier or +40 accuracy.
    chance = Math.max(5, Math.min(95, Math.floor(calculateHitChance((acc + (mercBonus?.acc ?? 0)) * AR_SCALE, dfn * AR_SCALE, aLvl, dLvl))));
    if (hgAccMult !== 1.0) {
      chance = Math.max(5, Math.min(95, Math.floor(chance * hgAccMult)));
    }
    roll = sim.rng.int(100);
    if (roll >= chance) {
      if (cb.log) logHit(sim, src, t, elem, part, chance, roll, raw, 0, -1);
      cb.emit(1, sim.x[t], sim.y[t], 0, 0);
      return;
    }
    if (isHeroTgt && src >= 0 && heroBlocks(sim)) {
      if (cb.log) logHit(sim, src, t, elem, part, chance, roll, raw, raw, 0);
      cb.emit(11, sim.x[t], sim.y[t], 0, 0); // shield turns the blow aside
      return;
    }
    let doubled = false;
    if (isHeroSrc || isAllySrc || (src >= 0 && hgCritBonus > 0)) {
      const baseCrit = isHeroSrc
        ? combineCritChance(Math.floor(sim.hero!.attr[1] / 8), srcHeroDeriv?.crit ?? 0)
        : isAllySrc
          ? (mercBonus?.critPct ?? 0)
          : 0;
      const crit = Math.min(100, Math.floor(baseCrit) + hgCritBonus);
      if (crit > 0 && sim.rng.int(100) < crit) {
        dmg *= 2; // critical strike
        doubled = true;
        cb.emit(6, sim.x[t], sim.y[t], 1, Elem.Physical);
      }
    }
    if (!doubled && srcHeroDeriv && srcHeroDeriv.deadlyStrike > 0) {
      const ds = calculateDeadlyStrike(dmg, srcHeroDeriv.deadlyStrike, sim.rng.int(100));
      dmg = ds.dmg;
      if (ds.isDeadly) cb.emit(6, sim.x[t], sim.y[t], 1, Elem.Physical);
    }
    if (srcHeroDeriv && srcHeroDeriv.crushingBlow > 0 && cb.hp[t] > 0 && sim.rng.int(100) < Math.min(100, srcHeroDeriv.crushingBlow)) {
      const isBoss = Boolean(cb.bossMods[t]?.length || cb.tier[t] >= 3);
      dmg += calculateCrushingBlowDamage(cb.hp[t], heroIsRanged(sim, src), isBoss, 0);
    }
    raw = Math.floor((dmg * PART_DMG[part]) / 100);
    dmg = Math.max(1, raw - partAbs(sim, t, part));
    if (cb.stMask[t] & (1 << St.Stone)) dmg = Math.max(1, dmg >> 1); // stone halves blows
    if (isHeroTgt) {
      heroUse(sim, 1); // Guard grows with blows taken
      sim.hero!.hits[part]++; // wear on the armour, paid as upkeep after the mission
    }
  } else {
    const isFoe = sim.team[t] !== 0;
    const tgtRank = getMonsterRank(sim, t);
    const isChampion = tgtRank === 'champion';
    const auraResDelta = getSalvationResistBonus(sim, t) + (isUnitUnderConviction(sim, t) ? -30 : 0);
    const baseRes = d.res[elem - 1] + cb.mod[mo + M.Res + elem - 1] + auraResDelta;
    const diff = sim.hero?.diff ?? (sim as unknown as { difficultyMode?: string | number }).difficultyMode;
    const res = calculateCalibratedResist(baseRes, elem, t, isFoe, isChampion, diff);
    // Reference order and caps: players top out at 75% (+maxRes up to 95%) resist, foes at 95%; 100 is true immunity; below -100 is clamped.
    const capRes = sim.team[t] === 0 ? Math.min(95, 75 + (tgtHeroDeriv?.maxRes[elem - 1] ?? 0)) : 95;
    dmg = res >= 100 ? 0 : Math.max(0, mitigateDamage(dmg, { resist: Math.min(capRes, res) }));
  }
  if (src >= 0 && sim.team[t] === 0 && sim.team[src] !== 0) {
    const diff = sim.hero?.diff ?? (sim as unknown as { difficultyMode?: string | number }).difficultyMode;
    const cal = getDifficultyCalibration(diff);
    const ngMult = sim.ngPlusTier > 0 ? 1 + 0.25 * sim.ngPlusTier : 1;
    const pct = Math.floor(rulesOf(sim).foeHitPct * cal.monsterDmgMult * ngMult);
    if (pct !== 100 && dmg > 0) dmg = Math.max(1, Math.floor((dmg * pct) / 100));
  }
  const cut = raw - dmg;
  if (cb.stMask[t] & (1 << St.Shield)) {
    const k = t * NST + St.Shield;
    const soak = Math.min(cb.stV[k], dmg);
    cb.stV[k] -= soak;
    dmg -= soak;
    if (cb.stV[k] <= 0) {
      cb.stMask[t] &= ~(1 << St.Shield);
      cb.stT[k] = 0;
      cb.emit(8, sim.x[t], sim.y[t], St.Shield + 16, 0);
    }
    if (dmg === 0) cb.emit(11, sim.x[t], sim.y[t], soak, 0);
  }
  cb.hp[t] -= dmg;
  if (cb.hp[t] <= 0 && isHeroTgt) {
    const h = sim.hero!;
    const cheat = tgtHeroDeriv?.cheatDeathHpPct ?? 0;
    h.skillCd = h.skillCd ?? {};
    if (cheat > 0 && (h.skillCd["cheat-death"] ?? 0) <= 0) {
      h.skillCd["cheat-death"] = 3600;
      cb.hp[t] = Math.max(1, Math.floor((cb.hpMax[t] * (15 + cheat)) / 100));
      cb.emit(7, sim.x[t], sim.y[t], cb.hp[t], 5);
    }
  }
  if (cb.log) logHit(sim, src, t, elem, part, chance, roll, raw, cut, dmg);
  if (dmg > 0 || !(cb.stMask[t] & (1 << St.Shield))) cb.emit(0, sim.x[t], sim.y[t], dmg, elem);
  if (dmg > 0) eliteOnHit(sim, t, dmg, src);

  if (dmg > 0 && tgtHeroDeriv && tgtHeroDeriv.fhr > 0 && shouldTriggerFlinch(dmg, cb.hpMax[t])) {
    const flinchTicks = getFHRDurationTicks(kitCls(sim.hero!.cls), tgtHeroDeriv.fhr);
    cb.cd[t] = Math.min(cb.cd[t], flinchTicks);
  }

  if (srcHeroDeriv && dmg > 0) {
    if (srcHeroDeriv.lifesteal > 0 && cb.hp[src] < cb.hpMax[src]) {
      const heal = calculateLeechAmount(dmg, srcHeroDeriv.lifesteal, sim.hero!.diff);
      if (heal > 0) {
        cb.hp[src] = Math.min(cb.hpMax[src], cb.hp[src] + heal);
        cb.emit(7, sim.x[src], sim.y[src], heal, 0);
      }
    }
    if (srcHeroDeriv.manasteal > 0 && cb.mana[src] < cb.manaMax[src]) {
      const manaGain = calculateLeechAmount(dmg, srcHeroDeriv.manasteal, sim.hero!.diff);
      if (manaGain > 0) cb.mana[src] = Math.min(cb.manaMax[src], cb.mana[src] + manaGain);
    }
    if (elem === Elem.Physical && srcHeroDeriv.openWounds > 0 && cb.hp[t] > 0 && sim.rng.int(100) < Math.min(100, srcHeroDeriv.openWounds)) {
      const owDmg = Math.max(1, Math.round(calculateOpenWoundsDamage(sim.hero!.level ?? 1, 160) / 8));
      addStatus(sim, t, St.Burn, 160, owDmg);
    }
  }

  // Elite affixes on struck
  if (dmg > 0 && cb.bossMods[t]?.includes('lightning_enchanted')) {
    cb.emit(6, sim.x[t], sim.y[t], 0, 0); // electric sparks
    if (src >= 0 && src !== t && sim.team[src] !== sim.team[t]) {
      strike(sim, src, 2, 5, Elem.Air, 12, t, depth + 1);
    }
  }

  // Thorns aura reflection: when taking melee physical damage, reflects damage back to attacker
  if (dmg > 0 && elem === Elem.Physical && src >= 0 && src !== t && sim.team[src] !== sim.team[t]) {
    const hasThorns = Boolean(cb.bossMods[t]?.includes('thorns') || isUnitUnderThorns(sim, t));
    if (hasThorns) {
      const reflectDmg = Math.max(1, Math.round(dmg * 0.75));
      strike(sim, src, reflectDmg, reflectDmg + 2, Elem.Physical, 20, t, depth + 1);
      cb.emit(6, sim.x[src], sim.y[src], 3, Elem.Physical);
    }
  }

  if (cb.hp[t] > 0 && sim.team[t] === 0 && (sim.hero === null || t !== sim.hero.id) && sim.town?.mercenaries?.length) {
    const merc = sim.town.mercenaries.find((m) => m.unitId === t && !m.fallen);
    if (merc) {
      checkAndConsumeMercAutoPotion(merc, cb.hp[t], cb.hpMax[t], (potId) => {
        const pDef = getItemDef(potId);
        const healAmt = pDef?.heal && pDef.heal > 0 ? pDef.heal : Math.max(20, Math.floor(cb.hpMax[t] * 0.4));
        cb.hp[t] = Math.min(cb.hpMax[t], cb.hp[t] + healAmt);
        cb.emit(7, sim.x[t], sim.y[t], healAmt, 0);
        return true;
      });
    }
  }

  if (cb.hp[t] <= 0) die(sim, t, elem, depth, src);
}

/** Elite affixes that act on a landed blow; everything they change is already hashed state. */
function eliteOnHit(sim: Sim, t: number, dmg: number, src: number): void {
  const cb = sim.cb;
  if (cb.hp[t] <= 0) return;
  const sm = src >= 0 && sim.team[src] !== sim.team[t] ? cb.bossMods[src] : undefined;
  if (sm?.includes('cursed') && sim.rng.int(100) < 50) addStatus(sim, t, St.Weaken, 100, 0);
  if (sm?.includes('mana_burn')) cb.mana[t] -= Math.min(cb.mana[t], 10);
  if (!cb.bossMods[t]?.includes('teleporting')) return;
  // Once, on falling under a third of life: heal back to just below that line and blink away.
  const third = Math.floor(cb.hpMax[t] / 3);
  if (cb.hp[t] >= third || cb.hp[t] + dmg < third) return;
  cb.hp[t] = Math.max(cb.hp[t], third - 1);
  const fx = Math.floor(sim.x[t] / FP);
  const fy = Math.floor(sim.y[t] / FP);
  for (let attempt = 0; attempt < 16; attempt++) {
    const dx = sim.rng.int(13) - 6;
    const dy = sim.rng.int(13) - 6;
    const steps = Math.max(Math.abs(dx), Math.abs(dy));
    if (steps < 4) continue;
    let clear = true; // a straight open line keeps it out of walled pockets
    for (let k = 1; clear && k <= steps; k++) {
      clear = !isBlockedAt(sim.map, fx + Math.round((dx * k) / steps), fy + Math.round((dy * k) / steps));
    }
    if (!clear) continue;
    cb.emit(9, sim.x[t], sim.y[t], 0, Elem.Astral);
    sim.place(t, fx + dx, fy + dy);
    sim.stop(t);
    return;
  }
}

function die(sim: Sim, t: number, elem = 0, depth = 0, src = -1): void {
  if (sim.hero !== null && t === sim.hero.id) {
    // Dying costs the walk back, never the run: the hero always respawns (in town when
    // the map has one) with the purse and the pack. Older mission maps still carry a
    // `hero-dead` -> `lose` trigger; it is inert now, because the hero is alive again
    // before the script gets to look. The defeat screen stays for scripted failures.
    respawnHero(sim, src);
    return;
  }
  const cb = sim.cb;
  if (sim.hero !== null && src === sim.hero.id && sim.team[t] !== 0) {
    const gain = derive(sim.hero).killMana ?? 0;
    const hid = sim.hero.id;
    if (gain > 0 && cb.mana[hid] < cb.manaMax[hid]) {
      cb.mana[hid] = Math.min(cb.manaMax[hid], cb.mana[hid] + gain);
      cb.emit(10, sim.x[hid], sim.y[hid], 2, 5);
    }
  }
  if (cb.bossMods[t]?.includes('fire_enchanted')) {
    cb.emit(1, sim.x[t], sim.y[t], 0, 0); // death fiery explosion
    const blastR = Math.round(1.8 * FP);
    const blastR2 = blastR * blastR;
    for (let u = 0; u < sim.count; u++) {
      if (sim.team[u] !== sim.team[t] && cb.hp[u] > 0) {
        const d2 = (sim.x[u] - sim.x[t]) ** 2 + (sim.y[u] - sim.y[t]) ** 2;
        if (d2 <= blastR2) {
          strike(sim, u, 4, 10, Elem.Fire, 14, t, depth + 1);
        }
      }
    }
  }
  dropLoot(sim, t);
  cb.hp[t] = 0;
  cb.alive[sim.team[t] & 3]--;
  cb.ord[t] = Ord.Still;
  cb.tgt[t] = -1;

  // Freeze Shatter: if killed while frozen (St.Slow) or by lethal frost damage (Elem.Water), shatter corpse into ice crystals
  const isFrozen = (cb.stMask[t] & (1 << St.Slow)) !== 0 || elem === Elem.Water;
  if (isFrozen) {
    cb.corp[t] = 0; // Corpse consumed and destroyed, preventing necromancer/shaman resurrection!
    cb.emit(10, sim.x[t], sim.y[t], 3, 0); // Event 10 (corpse event), v = 3 (freeze shatter)
  } else {
    cb.corp[t] = rulesOf(sim).corpse;
  }

  clearAllStatuses(sim, t);
  sim.stop(t);
  sim.markGridDirty();
  cb.emit(2, sim.x[t], sim.y[t], 0, 0);
  if (sim.team[t] === 0 && (sim.hero === null || t !== sim.hero.id) && sim.town) {
    sim.town.fallenVeterans = sim.town.fallenVeterans ?? [];
    const existingMerc = sim.town.mercenaries?.find((m) => m.unitId === t);
    if (existingMerc) {
      existingMerc.fallen = true;
      if (!sim.town.fallenVeterans.some((v) => v.unitId === t)) {
        sim.town.fallenVeterans.push(existingMerc);
      }
    } else if (!sim.town.fallenVeterans.some((v) => v.unitId === t)) {
      const vet = createMercenaryRecord(`merc-${t}`, DEFS[cb.kind[t]]?.name ?? 'Mercenary', cb.kind[t], t);
      vet.fallen = true;
      sim.town.fallenVeterans.push(vet);
    }
  }
  if (sim.team[t] !== 0) {
    onAct1EnemySlain(sim, t);
    if (src >= 0 && src < sim.count && sim.team[src] === 0 && (sim.hero === null || src !== sim.hero.id) && sim.town) {
      sim.town.mercenaries = sim.town.mercenaries ?? [];
      let mercRec = sim.town.mercenaries.find((m) => m.unitId === src);
      if (!mercRec) {
        mercRec = createMercenaryRecord(`merc-${src}`, DEFS[cb.kind[src]]?.name ?? 'Mercenary', cb.kind[src], src);
        sim.town.mercenaries.push(mercRec);
      }
      if (registerMercenaryKill(mercRec)) {
        cb.emit(6, sim.x[src], sim.y[src], mercRec.rank, 0);
      }
    }
    const fam = cb.family[t] ?? '';
    const su = getSuperUniqueForUnit(sim, t);
    const isActBoss = fam === 'morvessa' || fam === 'gorrathul' || fam === 'vesperion' || fam === 'ashkarath';
    const isBoss = isActBoss || Boolean(su) || (cb.bossMods[t]?.length ?? 0) > 0;
    if (isBoss) {
      const trophyId = su?.id || fam;
      if (trophyId) {
        cb.emit(13, sim.x[t], sim.y[t], t, su ? 1 : 0);
      }
      if (sim.town?.bounties) {
        let matchedSpecific = false;
        for (const townList of sim.town.bounties) {
          for (const bounty of townList) {
            if (!bounty.accepted || bounty.completed) continue;
            if ((su && (bounty.bossId === su.id || bounty.family === su.family)) || (fam && (bounty.bossId === fam || bounty.family === fam))) {
              bounty.completed = true;
              matchedSpecific = true;
            }
          }
        }
        if (!matchedSpecific) {
          for (const townList of sim.town.bounties) {
            for (const bounty of townList) {
              if (bounty.accepted && !bounty.completed) {
                bounty.completed = true;
              }
            }
          }
        }
      }
    }
    if (sim.hero !== null) {
      const tier = cb.tier[t] || 1;
      const bmods = cb.bossMods[t];
      const rankMult = bmods && bmods.length >= 2 ? 4 : bmods && bmods.length === 1 ? 2 : 1;
      const ngXpMult = sim.ngPlusTier > 0 ? 1 + 0.35 * sim.ngPlusTier : 1;
      const xp = Math.round(15 * tier * rankMult * ngXpMult);
      addHeroXp(sim, xp);
    }
    const bossBonus = cb.bossMods[t] && cb.bossMods[t].length > 0 ? 15 * cb.bossMods[t].length : 0;
    for (let s = 0; s < MAXS; s++) {
      if (cb.sG[s]) continue;
      cb.sX[s] = sim.x[t];
      cb.sY[s] = sim.y[t];
      cb.sG[s] = 4 + sim.rng.int(9) + (cb.kind[t] === Kind.Golem ? 20 : 0) + bossBonus;
      break;
    }
  }
}

/** Start a projectile at a fixed-point point. `sid` >= 0 makes it a spell: it casts that spell's effect on arrival. */
export function launch(sim: Sim, ox: number, oy: number, t: number, min: number, max: number, elem: number, acc: number, sid = -1, pow = 100, src = -1): void {
  const cb = sim.cb;
  for (let p = 0; p < MAXP; p++) {
    if (cb.pAlive[p]) continue;
    cb.pAlive[p] = 1;
    cb.pSrc[p] = src;
    cb.pPow[p] = pow;
    cb.pX[p] = ox;
    cb.pY[p] = oy;
    cb.pT[p] = t;
    cb.pMin[p] = min;
    cb.pMax[p] = max;
    cb.pEl[p] = elem;
    cb.pAcc[p] = acc;
    cb.pS[p] = sid + 1;
    return;
  }
  if (sid >= 0) spellHit(sim, t, sid, pow, src);
  else strike(sim, t, min, max, elem, acc, src); // pool full: hit at once
}

function heroIsRanged(sim: Sim, i: number): boolean {
  if (sim.hero === null || sim.hero.id !== i) return false;
  const wepId = sim.hero.eq[Slot.Weapon];
  if (wepId < 0) return false;
  const w = getItemDef(wepId);
  if (!w) return false;
  return isTwoHandedRanged(w);
}

export function unitReach(sim: Sim, i: number, d: KindDef): number {
  return heroIsRanged(sim, i) ? Math.max(d.reach, 7 * T) : d.reach;
}

export function unitIsRanged(sim: Sim, i: number, d: KindDef): boolean {
  return d.ranged || heroIsRanged(sim, i);
}

function attack(sim: Sim, i: number, t: number): void {
  const cb = sim.cb;
  const d = DEFS[cb.kind[i]];
  const m = cb.stMask[i];
  let cd = d.cd;
  const mo = i * MODN;
  let min = d.min + cb.mod[mo + M.Min];
  let max = d.max + cb.mod[mo + M.Max];
  let acc = d.acc + cb.mod[mo + M.Acc];
  if (sim.hero !== null && i === sim.hero.id) {
    if (!unitIsRanged(sim, i, d)) heroUse(sim, 0); // Blade grows with melee blows struck
    const ias = derive(sim.hero).ias;
    if (ias > 0) cd = getIASAttackCooldown(cd, ias);
  }
  if (m) {
    if (m & (1 << St.Haste)) cd = Math.round(cd * 0.7);
    else if (m & (1 << St.Slow)) cd = Math.round(cd * 1.4);
    if (m & (1 << St.Bless)) {
      min = Math.floor((min * 125) / 100);
      max = Math.floor((max * 125) / 100);
      acc += 3;
    }
    if (m & (1 << St.Weaken)) {
      min = Math.max(1, Math.floor((min * 70) / 100));
      max = Math.max(1, Math.floor((max * 70) / 100));
    }
  }
  const bmods = cb.bossMods[i];
  if (bmods && bmods.length > 0) {
    if (bmods.includes('extra_fast')) cd = Math.max(1, Math.round(cd * 0.7));
  }
  cb.cd[i] = cd;
  if (unitIsRanged(sim, i, d)) {
    if (d.elem === 0) cb.emit(12, sim.x[i], sim.y[i], 0, 0);
    launch(sim, sim.x[i], sim.y[i], t, min, max, d.elem, acc, -1, 100, i);
  }
  else strike(sim, t, min, max, d.elem, acc, i);
  if (bmods && bmods.length > 0) {
    if (bmods.includes('fire_enchanted')) {
      strike(sim, t, 3, 7, Elem.Fire, acc, i);
      cb.emit(1, sim.x[i], sim.y[i], 0, 0);
    }
  }

  // Boss attack procs
  const fam = cb.family[i];
  if (fam === 'morvessa') {
    addStatus(sim, t, St.Poison, 120, 3);
  } else if (fam === 'gorrathul') {
    addStatus(sim, t, St.Weaken, 100, 0);
    const cleaveR = Math.round(1.8 * FP);
    const cleaveR2 = cleaveR * cleaveR;
    for (let u = 0; u < sim.count; u++) {
      if (u !== t && sim.team[u] !== sim.team[i] && cb.hp[u] > 0 && !sim.hidden[u]) {
        const dx = sim.x[u] - sim.x[t];
        const dy = sim.y[u] - sim.y[t];
        if (dx * dx + dy * dy <= cleaveR2) {
          strike(sim, u, Math.max(1, min >> 1), Math.max(1, max >> 1), Elem.Earth, acc, i);
          addStatus(sim, u, St.Weaken, 60, 0);
        }
      }
    }
  }
}

function stepProjectiles(sim: Sim): void {
  const cb = sim.cb;
  for (let p = 0; p < MAXP; p++) {
    if (!cb.pAlive[p]) continue;
    const t = cb.pT[p];
    if (cb.hp[t] <= 0) {
      cb.pAlive[p] = 0;
      continue;
    }
    const dx = sim.x[t] - cb.pX[p];
    const dy = sim.y[t] - cb.pY[p];
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d <= PSPEED + 40) {
      cb.pAlive[p] = 0;
      if (cb.pS[p] > 0) spellHit(sim, t, cb.pS[p] - 1, cb.pPow[p], cb.pSrc[p]);
      else strike(sim, t, cb.pMin[p], cb.pMax[p], cb.pEl[p], cb.pAcc[p], cb.pSrc[p]);
    } else {
      cb.pX[p] += Math.round((dx * PSPEED) / d);
      cb.pY[p] += Math.round((dy * PSPEED) / d);
    }
  }
}

// ---- unit behaviour ----

const HG_RANGE_BONUS = Math.round(1.5 * FP);

export const RANGED_CHASE_MARGIN = Math.round(0.5 * FP);

export function effectiveReach(sim: Sim, src: number, tgt: number, baseReach: number, ranged: boolean): number {
  const h = sim.map?.height;
  if (!ranged || !h) return baseReach;
  const w = sim.map.w;
  const mh = sim.map.h;
  const ax = Math.max(0, Math.min(w - 1, sim.x[src] >> 8));
  const ay = Math.max(0, Math.min(mh - 1, sim.y[src] >> 8));
  const tx = Math.max(0, Math.min(w - 1, sim.x[tgt] >> 8));
  const ty = Math.max(0, Math.min(mh - 1, sim.y[tgt] >> 8));
  return h[ay * w + ax] - h[ty * w + tx] >= 2 ? baseReach + HG_RANGE_BONUS : baseReach;
}

function rangedStandoffTarget(sim: Sim, i: number, t: number, standoff: number, dd: number): [number, number] {
  if (dd <= 0) return [sim.x[t], sim.y[t]];
  const w = sim.map.w;
  const h = sim.map.h;
  const sr = sim.regionAt(Math.floor(sim.x[i] / FP), Math.floor(sim.y[i] / FP));
  const dx = sim.x[i] - sim.x[t];
  const dy = sim.y[i] - sim.y[t];
  const gx = Math.max(0, Math.min(w * FP - 1, sim.x[t] + Math.round((dx * standoff) / dd)));
  const gy = Math.max(0, Math.min(h * FP - 1, sim.y[t] + Math.round((dy * standoff) / dd)));
  const tx = Math.floor(gx / FP);
  const ty = Math.floor(gy / FP);
  if (sr >= 0 && tx >= 0 && ty >= 0 && tx < w && ty < h && !isBlockedAt(sim.map, tx, ty) && sim.regionAt(tx, ty) === sr) {
    return [gx, gy];
  }
  return [sim.x[t], sim.y[t]];
}

/** Close in on `t` and attack when in reach. */
function fight(sim: Sim, i: number, t: number): void {
  const cb = sim.cb;
  const d = DEFS[cb.kind[i]];
  const ranged = unitIsRanged(sim, i, d);
  const reach = effectiveReach(sim, i, t, unitReach(sim, i, d), ranged);
  const dd = dist(sim, i, sim.x[t], sim.y[t]);
  const standoff = Math.max(FP, reach - RANGED_CHASE_MARGIN);
  const stopReach = ranged && sim.moving[i] ? standoff : reach;
  if (dd <= stopReach) {
    if (sim.moving[i]) sim.stop(i);
    sim.dir[i] = dir16(sim.x[t] - sim.x[i], sim.y[t] - sim.y[i]);
    if (cb.cd[i] === 0) attack(sim, i, t);
    return;
  }
  const [gx, gy] = ranged ? rangedStandoffTarget(sim, i, t, standoff, dd) : [sim.x[t], sim.y[t]];
  const same = Math.floor(sim.tx[i] / FP) === Math.floor(gx / FP) && Math.floor(sim.ty[i] / FP) === Math.floor(gy / FP);
  if (!sim.moving[i] || (!same && ((sim.tick + i) & 7) === 0)) sim.goTo(i, gx, gy);
}

function returnTo(sim: Sim, i: number, x: number, y: number, slack: number): void {
  if (dist(sim, i, x, y) <= slack) {
    if (sim.moving[i] && sim.tx[i] === x && sim.ty[i] === y) return;
    if (sim.moving[i]) sim.stop(i);
    return;
  }
  if (!sim.moving[i] || sim.tx[i] !== x || sim.ty[i] !== y) sim.goTo(i, x, y);
}

function unitThink(sim: Sim, i: number): void {
  const cb = sim.cb;
  const d = DEFS[cb.kind[i]];
  const scan = ((sim.tick + i) & (PROJ_SCAN - 1)) === 0;
  let t = cb.tgt[i];
  const o = cb.ord[i];
  const heroAuto = sim.hero !== null && i === sim.hero.id && cb.cd[i] === 0;
  if ((scan || heroAuto) && cb.auto[i] && (o === Ord.Guard || o === Ord.Hold || o === Ord.Swarm || o === Ord.Attack || o === Ord.Defend) && autoCast(sim, i)) return;
  switch (o) {
    case Ord.Still:
      return;
    case Ord.Move:
      if (!sim.moving[i]) toGuard(sim, i);
      return;
    case Ord.Retreat: {
      if (!sim.moving[i] || sim.tick - cb.aux[i] >= 45) {
        sim.stop(i);
        toGuard(sim, i);
      }
      return;
    }
    case Ord.Guard: {
      if (valid(sim, t) && (sim.x[t] - cb.px[i]) ** 2 + (sim.y[t] - cb.py[i]) ** 2 > LEASH * LEASH) t = -1;
      if (!valid(sim, t)) t = scan ? enemyNear(sim, i, AGGRO, cb.px[i], cb.py[i], LEASH) : -1;
      cb.tgt[i] = t;
      if (t >= 0) fight(sim, i, t);
      else returnTo(sim, i, cb.px[i], cb.py[i], NEAR_POST);
      return;
    }
    case Ord.Hold: {
      const reach = unitReach(sim, i, d);
      const ranged = unitIsRanged(sim, i, d);
      if (!valid(sim, t) || dist(sim, i, sim.x[t], sim.y[t]) > effectiveReach(sim, i, t, reach, ranged)) {
        const scanReach = ranged && sim.map?.height ? reach + Math.round(1.5 * FP) : reach;
        const cand = (sim.tick + i) & 1 ? -1 : enemyNear(sim, i, scanReach, 0, 0, 0);
        t = cand >= 0 && dist(sim, i, sim.x[cand], sim.y[cand]) <= effectiveReach(sim, i, cand, reach, ranged) ? cand : -1;
      }
      cb.tgt[i] = t;
      if (t >= 0) {
        sim.dir[i] = dir16(sim.x[t] - sim.x[i], sim.y[t] - sim.y[i]);
        if (cb.cd[i] === 0) attack(sim, i, t);
      }
      return;
    }
    case Ord.Attack: {
      if (cb.aux[i] === 1) {
        if (valid(sim, t)) fight(sim, i, t);
        else toGuard(sim, i);
        return;
      }
      if (!valid(sim, t)) t = scan ? enemyNear(sim, i, ATTACK_SIGHT, 0, 0, 0) : -1;
      cb.tgt[i] = t;
      if (t >= 0) fight(sim, i, t);
      else if (dist(sim, i, cb.px[i], cb.py[i]) <= NEAR_POST && !sim.moving[i]) toGuard(sim, i);
      else if (!sim.moving[i] || sim.tx[i] !== cb.px[i]) sim.goTo(i, cb.px[i], cb.py[i]);
      return;
    }
    case Ord.Swarm: {
      if (!valid(sim, t)) t = scan ? enemyNear(sim, i, SWARM_SIGHT, 0, 0, 0) : -1;
      cb.tgt[i] = t;
      if (t >= 0) fight(sim, i, t);
      else if (dist(sim, i, cb.px[i], cb.py[i]) > NEAR_POST) returnTo(sim, i, cb.px[i], cb.py[i], NEAR_POST);
      return;
    }
    case Ord.Defend: {
      const w = cb.aux[i];
      if (!valid(sim, w)) {
        toGuard(sim, i);
        return;
      }
      const wx = sim.x[w];
      const wy = sim.y[w];
      if (valid(sim, t) && (sim.x[t] - wx) ** 2 + (sim.y[t] - wy) ** 2 > DEFEND_LEASH * DEFEND_LEASH) t = -1;
      if (!valid(sim, t)) t = scan ? enemyNear(sim, i, DEFEND_SIGHT, wx, wy, DEFEND_LEASH) : -1;
      cb.tgt[i] = t;
      if (t >= 0) fight(sim, i, t);
      else if (dist(sim, i, wx, wy) > FOLLOW) {
        if (!sim.moving[i] || ((sim.tick + i) & 7) === 0) sim.goTo(i, wx, wy);
      } else if (sim.moving[i]) sim.stop(i);
      return;
    }
    case Ord.Cast: {
      const sid = cb.aux[i];
      if ((!d.caster && cb.known[i] === 0) || !knows(sim, i, sid)) {
        toGuard(sim, i);
        return;
      }
      // Shield Bash requires a shield equipped on the hero (portrait + sprite + sim rule).
      if (sid === SHIELD_BASH_SID && !unitCanUseShield(sim, i)) {
        toGuard(sim, i);
        return;
      }
      const sp = SPELLS[sid];
      let gx = sim.x[i];
      let gy = sim.y[i];
      if (sp.tk === Tk.Ground) {
        gx = cb.px[i];
        gy = cb.py[i];
      } else if (sp.tk !== Tk.Self) {
        if (!validTarget(sim, i, sid, t)) {
          toGuard(sim, i);
          return;
        }
        gx = sim.x[t];
        gy = sim.y[t];
      }
      if (sp.tk !== Tk.Self && dist(sim, i, gx, gy) > sp.reach * FP) {
        if (!sim.moving[i] || ((sim.tick + i) & 7) === 0) sim.goTo(i, gx, gy);
        return;
      }
      if (sim.moving[i]) sim.stop(i);
      if (sp.tk !== Tk.Self) sim.dir[i] = dir16(gx - sim.x[i], gy - sim.y[i]);
      if (cb.cd[i] > 0) return;
      if (cb.mana[i] < sp.cost) {
        cb.emit(4, sim.x[i], sim.y[i], 0, 0);
        toGuard(sim, i);
        return;
      }
      castSpell(sim, i, sid, t, gx, gy);
      toGuard(sim, i);
      return;
    }
    case Ord.Pickup: {
      const s = cb.aux[i];
      if (s >= MAXS) {
        const b = s - MAXS;
        if (b >= MAXB || !cb.bI[b] || sim.hero === null || sim.hero.id !== i) {
          toGuard(sim, i);
          return;
        }
        if (dist(sim, i, cb.bX[b], cb.bY[b]) <= Math.round(0.8 * FP)) {
          pickBag(sim, b);
          toGuard(sim, i);
          return;
        }
        if (!sim.moving[i]) sim.goTo(i, cb.bX[b], cb.bY[b]);
        return;
      }
      if (s < 0 || !cb.sG[s] || s >= MAXS) {
        toGuard(sim, i);
        return;
      }
      if (dist(sim, i, cb.sX[s], cb.sY[s]) <= Math.round(0.8 * FP)) {
        cb.gold[sim.team[i] & 3] += cb.sG[s];
        cb.emit(3, cb.sX[s], cb.sY[s], cb.sG[s], 0);
        cb.sG[s] = 0;
        toGuard(sim, i);
        return;
      }
      if (!sim.moving[i]) sim.goTo(i, cb.sX[s], cb.sY[s]);
    }
  }
}

function bossTick(sim: Sim, i: number): void {
  const cb = sim.cb;
  const fam = cb.family[i];
  if (!fam) return;

  const t = cb.tgt[i];
  const hasTarget = t >= 0 && cb.hp[t] > 0 && sim.team[t] !== sim.team[i] && !sim.hidden[t];

  if (fam === 'morvessa') {
    // 1. Brood Hatch: summons/phases in dormant broodlings when damaged or periodically
    if (hasTarget && (sim.tick % 80 === 0 || cb.hp[i] < Math.floor(cb.hpMax[i] * 0.6))) {
      let hatched = 0;
      for (let u = 0; u < sim.count; u++) {
        if (sim.team[u] === sim.team[i] && sim.hidden[u] && cb.hp[u] > 0) {
          sim.hidden[u] = 0;
          cb.ord[u] = Ord.Swarm;
          cb.tgt[u] = t;
          cb.px[u] = sim.x[t];
          cb.py[u] = sim.y[t];
          hatched++;
          if (hatched >= 2) break;
        }
      }
      if (hatched > 0) cb.emit(6, sim.x[i], sim.y[i], 0, 0);
    }

    // 2. Poison Spray DoT (ranged spray)
    if (hasTarget && sim.tick % 35 === 0) {
      const d = dist(sim, i, sim.x[t], sim.y[t]);
      if (d <= 6 * FP) {
        const dmg = 12 + sim.rng.int(8);
        strike(sim, t, dmg, dmg + 6, Elem.Earth, 12, i);
        addStatus(sim, t, St.Poison, 150, 3);
        cb.emit(12, sim.x[t], sim.y[t], 0, 0);
      }
    }

    // 3. Spine Lash knockdown (melee tail strike)
    if (hasTarget && sim.tick % 30 === 0) {
      const d = dist(sim, i, sim.x[t], sim.y[t]);
      if (d <= Math.round(1.6 * FP)) {
        const lashDmg = 22 + sim.rng.int(10);
        strike(sim, t, lashDmg, lashDmg + 8, Elem.Physical, 15, i);
        cb.cd[t] = Math.max(cb.cd[t], 25);
        addStatus(sim, t, St.Slow, 60, 0);
        const dx = sim.x[t] - sim.x[i];
        const dy = sim.y[t] - sim.y[i];
        const distLen = Math.hypot(dx, dy) || 1;
        const slid = safeSlideTo(sim.map, sim.x[t], sim.y[t], sim.x[t] + (dx / distLen) * FP, sim.y[t] + (dy / distLen) * FP);
        sim.x[t] = slid.x;
        sim.y[t] = slid.y;
        sim.markGridDirty();
        cb.emit(2, sim.x[t], sim.y[t], 0, 0);
      }
    }
  } else if (fam === 'gorrathul') {
    // 1. Holy Freeze slow aura
    if (sim.tick % 25 === 0) {
      const auraR2 = (5.5 * FP) ** 2;
      for (let u = 0; u < sim.count; u++) {
        if (sim.team[u] !== sim.team[i] && cb.hp[u] > 0 && !sim.hidden[u]) {
          const dx = sim.x[u] - sim.x[i];
          const dy = sim.y[u] - sim.y[i];
          if (dx * dx + dy * dy <= auraR2) {
            addStatus(sim, u, St.Slow, 50, 0);
            const chill = 4 + sim.rng.int(4);
            strike(sim, u, chill, chill + 2, Elem.Water, 10, i);
          }
        }
      }
      cb.emit(5, sim.x[i], sim.y[i], 0, 0);
    }

    // 2. Subterranean Charge
    if (hasTarget && sim.tick % 50 === 0) {
      const d = dist(sim, i, sim.x[t], sim.y[t]);
      if (d >= 3 * FP && d <= 8 * FP) {
        const slid = safeSlideTo(
          sim.map,
          sim.x[i],
          sim.y[i],
          sim.x[t] - Math.round(((sim.x[t] - sim.x[i]) / d) * Math.round(0.8 * FP)),
          sim.y[t] - Math.round(((sim.y[t] - sim.y[i]) / d) * Math.round(0.8 * FP)),
        );
        sim.x[i] = slid.x;
        sim.y[i] = slid.y;
        sim.markGridDirty();
        const crashDmg = 25 + sim.rng.int(15);
        strike(sim, t, crashDmg, crashDmg + 10, Elem.Physical, 15, i);
        addStatus(sim, t, St.Slow, 60, 0);
        cb.emit(2, sim.x[i], sim.y[i], 0, 0);
      }
    }
  } else if (fam === 'vesperion') {
    // 1. Ball Lightning Piercing
    if (hasTarget && sim.tick % 35 === 0) {
      const d = dist(sim, i, sim.x[t], sim.y[t]);
      if (d <= 7 * FP) {
        const ballDmg = 18 + sim.rng.int(12);
        strike(sim, t, ballDmg, ballDmg + 8, Elem.Air, 14, i);
        for (let u = 0; u < sim.count; u++) {
          if (u !== t && sim.team[u] !== sim.team[i] && cb.hp[u] > 0 && !sim.hidden[u]) {
            if (dist(sim, u, (sim.x[i] + sim.x[t]) >> 1, (sim.y[i] + sim.y[t]) >> 1) <= 2 * FP) {
              strike(sim, u, ballDmg >> 1, (ballDmg >> 1) + 4, Elem.Air, 10, i);
            }
          }
        }
        cb.emit(10, sim.x[t], sim.y[t], 0, 0);
      }
    }

    // 2. Soul Siphon Mana Drain
    if (hasTarget && sim.tick % 45 === 0) {
      if (cb.mana[t] > 0) {
        const drain = Math.min(cb.mana[t], 25);
        cb.mana[t] -= drain;
        cb.hp[i] = Math.min(cb.hpMax[i], cb.hp[i] + drain);
        strike(sim, t, 14, 20, Elem.Astral, 15, i);
        cb.emit(4, sim.x[t], sim.y[t], 0, 0);
      }
    }

    // 3. Frost Nova
    if (sim.tick % 55 === 0) {
      const novaR2 = (4 * FP) ** 2;
      let hit = false;
      for (let u = 0; u < sim.count; u++) {
        if (sim.team[u] !== sim.team[i] && cb.hp[u] > 0 && !sim.hidden[u]) {
          const dx = sim.x[u] - sim.x[i];
          const dy = sim.y[u] - sim.y[i];
          if (dx * dx + dy * dy <= novaR2) {
            const novaDmg = 15 + sim.rng.int(10);
            strike(sim, u, novaDmg, novaDmg + 6, Elem.Water, 12, i);
            addStatus(sim, u, St.Slow, 75, 0);
            hit = true;
          }
        }
      }
      if (hit) cb.emit(5, sim.x[i], sim.y[i], 0, 0);
    }
  } else if (fam === 'ashkarath') {
    // 1. Hellfire Breath
    if (hasTarget && sim.tick % 40 === 0) {
      const d = dist(sim, i, sim.x[t], sim.y[t]);
      if (d <= 5 * FP) {
        const breathDmg = 24 + sim.rng.int(14);
        strike(sim, t, breathDmg, breathDmg + 10, Elem.Fire, 14, i);
        addStatus(sim, t, St.Burn, 80, 5);
        cb.emit(1, sim.x[t], sim.y[t], 0, 0);
      }
    }

    // 2. Fire Ring
    if (sim.tick % 70 === 0) {
      const ringR2 = (4 * FP) ** 2;
      for (let u = 0; u < sim.count; u++) {
        if (sim.team[u] !== sim.team[i] && cb.hp[u] > 0 && !sim.hidden[u]) {
          const dx = sim.x[u] - sim.x[i];
          const dy = sim.y[u] - sim.y[i];
          if (dx * dx + dy * dy <= ringR2) {
            const fireDmg = 18 + sim.rng.int(12);
            strike(sim, u, fireDmg, fireDmg + 6, Elem.Fire, 12, i);
            addStatus(sim, u, St.Burn, 60, 4);
          }
        }
      }
      cb.emit(1, sim.x[i], sim.y[i], 0, 0);
    }

    // 3. Bone Prison
    if (hasTarget && sim.tick % 90 === 0) {
      addStatus(sim, t, St.Stone, 45, 0);
      if (sim.moving[t]) sim.stop(t);
      cb.emit(2, sim.x[t], sim.y[t], 0, 0);
    }

    // 4. Red Lightning: Devastating piercing stream of crimson demonic lightning
    if (hasTarget && sim.tick % 50 === 0) {
      const d = dist(sim, i, sim.x[t], sim.y[t]);
      if (d <= 7 * FP) {
        const lightningDmg = 26 + sim.rng.int(16);
        strike(sim, t, lightningDmg, lightningDmg + 10, Elem.Fire, 16, i);
        strike(sim, t, lightningDmg >> 1, (lightningDmg >> 1) + 6, Elem.Astral, 14, i);
        cb.emit(10, sim.x[t], sim.y[t], 0, 0);
      }
    }
  }
}

/** One combat tick: mana, unit decisions, projectiles. Runs after commands and before steering. */
export function think(sim: Sim): void {
  const cb = sim.cb;
  const regen = sim.tick % 25 === 0;
  for (let i = 0; i < sim.count; i++) {
    if (cb.hp[i] <= 0) {
      if (cb.corp[i] > 0) cb.corp[i]--;
      continue;
    }
    if (sim.hidden[i]) continue;
    if (regen && cb.mana[i] < cb.manaMax[i]) cb.mana[i] = Math.min(cb.manaMax[i], cb.mana[i] + 1 + cb.mod[i * MODN + M.Regen]);
    if (cb.cd[i] > 0) cb.cd[i]--;
    const m = cb.stMask[i];
    if (m) {
      statusTick(sim, i);
      if (cb.hp[i] <= 0) continue;
      if (cb.stMask[i] & (1 << St.Stone)) {
        if (sim.moving[i]) sim.stop(i);
        continue;
      }
    }
    unitThink(sim, i);
    bossTick(sim, i);
  }
  if (sim.hero) heroTick(sim);

  // Hero Gold Vacuum: automatically collect gold piles within 1.8 tiles radius
  if (sim.hero && cb.hp[sim.hero.id] > 0) {
    const hid = sim.hero.id;
    const hx = sim.x[hid];
    const hy = sim.y[hid];
    const vacDistSq = Math.round(1.8 * FP) ** 2;
    for (let s = 0; s < MAXS; s++) {
      if (!cb.sG[s]) continue;
      const dx = cb.sX[s] - hx;
      const dy = cb.sY[s] - hy;
      if (dx * dx + dy * dy <= vacDistSq) {
        cb.gold[sim.team[hid] & 3] += cb.sG[s];
        cb.emit(3, cb.sX[s], cb.sY[s], cb.sG[s], 0);
        cb.sG[s] = 0;
        if (cb.ord[hid] === Ord.Pickup && cb.aux[hid] === s) {
          toGuard(sim, hid);
        }
      }
    }
  }

  stepProjectiles(sim);
}

export const POOLS = { projectiles: MAXP, sacks: MAXS, bags: MAXB };
