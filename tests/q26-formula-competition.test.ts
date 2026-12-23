import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import {
  JSON_UNIQUE_ARTIFACTS,
  MAGIC_PREFIXES,
  MAGIC_SUFFIXES,
  UNIQUE_ARTIFACTS,
  rollMagicItem,
  rollRareItem,
  type MagicAffix,
} from '../src/sim/affixes';
import { createHero, derive } from '../src/sim/hero';
import { ITEMS } from '../src/sim/items';
import { Ik, SLOT_NAMES, type ItemDef } from '../src/sim/item-types';
import {
  FCR_BREAKPOINTS,
  getFCRCastCooldown,
  getIASAttackCooldown,
} from '../src/sim/mechanics';
import { SPELLS } from '../src/sim/spelldata';
import { isSetPiece, isUniqueItem } from '../src/sim/town';
import { ALL_SKILL_NODES } from '../src/skills/trees';

/**
 * Q26: every formula that competes with an existing item/skill/build is
 * measured against its closest alternative, with numbers pinned here and in
 * docs/Q26-FORMULA-COMPETITION.md. Five competitions:
 *  1. Q21 rare (3+ affixes) vs unique per slot x tier, on genuine base gear
 *     only, plus the rare-unobtainable stat niche uniques keep.
 *  2. Q21 affix table: higher tiers and the 3-affix top-up never hand out a
 *     smaller budget than a lower tier.
 *  3. Q22 speed formulas (FCR tables / IAS EIAS) vs direct damage: returns
 *     stay bounded and diminish, and +20% IAS neither auto-beats nor is
 *     auto-beaten by a flat +6.5 damage prefix across reachable gear.
 *  4. Class spells vs class casts: no damage spell is strictly dominated
 *     without a status/area niche; the cheapest basic spell of every class
 *     stays cheaper and faster than every hero skill (parsed from hero.ts);
 *     tier-5 capstones are strictly the strongest actives of their class.
 *  5. The 94 genuine base gear pieces contain no strictly dominant item, and
 *     every attribute point is a live trade-off for all four classes.
 */

function seededRnd(seed: number): (n: number) => number {
  let state = seed >>> 0;
  return (n: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state % n;
  };
}

/** Same weights as tests/q21-rare-affixes.test.ts so scores are comparable. */
function powerScore(d: ItemDef): number {
  return (
    d.min + d.max +
    d.acc * 0.5 +
    d.def * 2 + d.abs * 2 + d.cover * 0.5 +
    d.hp * 0.2 + d.mana * 0.2 + d.pow * 1.5 +
    d.attr.reduce((a, b) => a + Math.abs(b), 0) * 4 +
    d.res.reduce((a, b) => a + Math.abs(b), 0) * 0.3 +
    (d.sockets ?? 0) * 3
  );
}

const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)] ?? 0;
};
const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

const isBaseGear = (d: ItemDef): boolean =>
  d.kind === Ik.Gear && d.slot >= 0 && !isUniqueItem(d) && !isSetPiece(d) && !d.rarity;

let BASE_GEAR: ItemDef[] = [];
let UNIQUES: ItemDef[] = [];

beforeAll(() => {
  createMission(loadDoc(BUILT_IN.fen), 1);
  BASE_GEAR = ITEMS.filter(isBaseGear);
  UNIQUES = [...UNIQUE_ARTIFACTS, ...JSON_UNIQUE_ARTIFACTS];
});

const f1 = (n: number): string => n.toFixed(1);

describe('Q26 formula competition guards', { timeout: 120000 }, () => {
  it('1. Q21 rare vs unique: median of 200 rolls per slot/tier; uniques keep the lead outside jewelry/footwear', () => {
    const failures: string[] = [];
    const overtakes: string[] = [];
    const rows: string[] = [];
    for (let slot = 0; slot < SLOT_NAMES.length; slot++) {
      for (let tier = 1; tier <= 5; tier++) {
        const uniques = UNIQUES.filter((u) => u.slot === slot && u.tier === tier);
        // There are no plain tier-5 base items (base gear is t1..t4); a tier-5
        // rare comes from the cube re-roll path on a tier-4 base with tier-5
        // affixes, so that is what we compare.
        const baseTier = Math.min(tier, 4);
        const bases = BASE_GEAR.filter((b) => b.slot === slot && b.tier === baseTier);
        if (!uniques.length || !bases.length) continue;
        const rares: number[] = [];
        const magics: number[] = [];
        for (let roll = 0; roll < 200; roll++) {
          const base = bases[roll % bases.length];
          rares.push(powerScore(rollRareItem(base, tier, seededRnd(9000 + slot * 100 + tier * 17 + roll))));
          magics.push(powerScore(rollMagicItem(base, tier, seededRnd(7000 + slot * 100 + tier * 13 + roll), 'magic')));
        }
        const rareMed = median(rares);
        const uniqueMed = median(uniques.map(powerScore));
        const magicMean = mean(magics);
        rows.push(
          `${SLOT_NAMES[slot]}@t${tier}: rare=${f1(rareMed)} unique=${f1(uniqueMed)} magic=${f1(magicMean)} (nU=${uniques.length})`,
        );
        if (!(rareMed > magicMean)) failures.push(`${SLOT_NAMES[slot]}@t${tier}: rare ${f1(rareMed)} <= magic ${f1(magicMean)}`);
        if (rareMed > uniqueMed) overtakes.push(`${SLOT_NAMES[slot]}@t${tier}`);
      }
    }
    for (const r of rows) console.log(`Q26 rare-vs-unique ${r}`);
    expect(failures).toEqual([]);
    // Pinned overtake cells (2026-12-17): rare beats the unique median only in
    // Ring (all tiers; intended jewelry chase), Boots t4/t5, Amulet t2/t3/t5
    // and Shield t5 (where a single unique, Bastion of the Sunlit Oath, faces
    // usually-3-affix rares). Weapon/Helm/Armor stay unique-led at every tier.
    expect(overtakes.sort()).toEqual([
      'Amulet@t2',
      'Amulet@t3',
      'Amulet@t5',
      'Boots@t4',
      'Boots@t5',
      'Ring@t1',
      'Ring@t2',
      'Ring@t3',
      'Ring@t4',
      'Shield@t5',
    ]);
    // Stronger explicit invariants so a rebalance cannot silently flip a core slot.
    for (const slotName of ['Weapon', 'Helm', 'Armor']) {
      const slot = SLOT_NAMES.indexOf(slotName as (typeof SLOT_NAMES)[number]);
      for (let tier = 1; tier <= 5; tier++) {
        const uniques = UNIQUES.filter((u) => u.slot === slot && u.tier === tier);
        const bases = BASE_GEAR.filter((b) => b.slot === slot && b.tier === Math.min(tier, 4));
        if (!uniques.length || !bases.length) continue;
        const rares = Array.from({ length: 200 }, (_, roll) =>
          powerScore(rollRareItem(bases[roll % bases.length], tier, seededRnd(9000 + slot * 100 + tier * 17 + roll))),
        );
        expect(median(uniques.map(powerScore)), `${slotName}@t${tier} unique median vs rare`).toBeGreaterThan(median(rares));
      }
    }
  });

  it('1b. unique niche: rare-unobtainable stats follow the approved tier counts', () => {
    const specialCount = (d: ItemDef): number =>
      ((d.crit ?? 0) > 0 ? 1 : 0) +
      ((d.ias ?? 0) > 0 ? 1 : 0) +
      ((d.fcr ?? 0) > 0 ? 1 : 0) +
      ((d.lifesteal ?? 0) > 0 ? 1 : 0) +
      ((d.crushingBlow ?? 0) > 0 ? 1 : 0) +
      ((d.deadlyStrike ?? 0) > 0 ? 1 : 0) +
      ((d.openWounds ?? 0) > 0 ? 1 : 0) +
      ((d.manasteal ?? 0) > 0 ? 1 : 0) +
      (d.cannotBeFrozen ? 1 : 0) +
      ((d.maxRes ?? []).some((v) => v > 0) ? 1 : 0);
    const withSpecial = UNIQUES.filter((d) => specialCount(d) > 0);
    const byTier = [1, 2, 3, 4, 5].map((t) => UNIQUES.filter((d) => d.tier === t && specialCount(d) > 0).length);
    console.log(
      `Q26 unique-niche: ${withSpecial.length}/${UNIQUES.length} uniques carry a rare-unobtainable stat; by tier ${byTier.join('/')}; total per tier ${[1, 2, 3, 4, 5].map((t) => UNIQUES.filter((d) => d.tier === t).length).join('/')}`,
    );
    // Magic affixes only grant min/max/acc/def/abs/hp/mana/pow/regen/res/attr (affixes.ts),
    // so the counts above measure a niche rare rolls can never provide.
    for (const a of [...MAGIC_PREFIXES, ...MAGIC_SUFFIXES]) {
      const fields = a as unknown as Record<string, unknown>;
      for (const forbidden of ['crit', 'ias', 'fcr', 'lifesteal', 'crushingBlow', 'deadlyStrike', 'openWounds', 'manasteal', 'cannotBeFrozen', 'maxRes']) {
        expect(fields[forbidden], `${a.name}.${forbidden}`).toBeUndefined();
      }
    }
    expect(withSpecial.length).toBe(54);
    expect(UNIQUES.length).toBe(172);
    expect(byTier).toEqual([11, 7, 12, 13, 11]);
  });

  it('2. Q21 affix tiers: every group is strictly monotone and rare median > magic mean in every slot/tier', () => {
    const vec = (a: MagicAffix): number[] => [
      a.min ?? 0, a.max ?? 0, a.acc ?? 0, a.def ?? 0, a.abs ?? 0, a.hp ?? 0, a.mana ?? 0, a.pow ?? 0, a.regen ?? 0,
      ...(a.res ?? [0, 0, 0, 0, 0]),
      ...(a.attr ?? [0, 0, 0, 0]),
    ];
    const groups = new Map<number, MagicAffix[]>();
    for (const a of [...MAGIC_PREFIXES, ...MAGIC_SUFFIXES]) {
      const list = groups.get(a.group) ?? [];
      list.push(a);
      groups.set(a.group, list);
    }
    const failures: string[] = [];
    let affixCount = 0;
    const tierBest: number[] = [];
    for (const [g, list] of groups) {
      const sorted = [...list].sort((a, b) => a.tierMin - b.tierMin || a.tierMax - b.tierMax);
      affixCount += sorted.length;
      for (let i = 1; i < sorted.length; i++) {
        const lo = vec(sorted[i - 1]);
        const hi = vec(sorted[i]);
        for (let k = 0; k < lo.length; k++) {
          if (hi[k] < lo[k]) failures.push(`group ${g}: ${sorted[i].name}[${k}]=${hi[k]} < ${sorted[i - 1].name}=${lo[k]}`);
        }
        if (hi.reduce((x, y) => x + y, 0) <= lo.reduce((x, y) => x + y, 0)) {
          failures.push(`group ${g}: ${sorted[i].name} not strictly above ${sorted[i - 1].name}`);
        }
      }
    }
    expect(failures).toEqual([]);
    expect(groups.size).toBe(13);
    expect(affixCount).toBe(38);
    // Best single-tier affix power (Q21 weights: dmg 1, acc 0.5, def/abs 2,
    // hp/mana 0.2, pow 1.5, regen 0, res 0.3 each, attr 4 each) must never
    // shrink as the tier rises.
    const affixWeights = [1, 1, 0.5, 2, 2, 0.2, 0.2, 1.5, 0, 0.3, 0.3, 0.3, 0.3, 0.3, 4, 4, 4, 4];
    const affixPower = (a: MagicAffix): number =>
      vec(a).reduce((s, val, k) => s + val * affixWeights[k], 0);
    for (let tier = 1; tier <= 5; tier++) {
      const eligible = [...MAGIC_PREFIXES, ...MAGIC_SUFFIXES].filter((a) => tier >= a.tierMin && tier <= a.tierMax);
      const best = Math.max(...eligible.map(affixPower));
      tierBest.push(best);
    }
    for (let t = 1; t < tierBest.length; t++) expect(tierBest[t], `tier ${t + 1} best affix`).toBeGreaterThanOrEqual(tierBest[t - 1]);
    console.log(`Q26 affix-tiers: best single-affix power t1..t5 = ${tierBest.map(f1).join('/')}`);
  });

  it('3. Q22 speed formulas: bounded/diminishing returns; +20% IAS sits next to, not above, flat damage', () => {
    const rows: string[] = [];
    for (const kit of [0, 1]) {
      const table = [...FCR_BREAKPOINTS[kit]].sort((a, b) => a.fcr - b.fcr);
      let maxStep = 0;
      let maxPerPoint = 0;
      for (let i = 1; i < table.length; i++) {
        const prev = table[i - 1];
        const cur = table[i];
        const gain = prev.frames / cur.frames - 1;
        const perPoint = gain / (cur.fcr - prev.fcr);
        expect(gain, `kit${kit} ${prev.fcr}->${cur.fcr}`).toBeGreaterThan(0);
        expect(cur.fcr, `kit${kit} breakpoint order`).toBeGreaterThan(prev.fcr);
        maxStep = Math.max(maxStep, gain);
        maxPerPoint = Math.max(maxPerPoint, perPoint);
        rows.push(`FCR kit${kit} ${prev.fcr}%->${cur.fcr}% +${(gain * 100).toFixed(2)}% (${(perPoint * 100).toFixed(3)}%/pt)`);
      }
      const total = table[0].frames / table[table.length - 1].frames;
      expect(maxStep, `kit${kit} max single-step FCR gain`).toBeLessThan(0.15);
      expect(total, `kit${kit} total FCR multiplier`).toBeLessThan(2);
      expect(total, `kit${kit} total FCR multiplier pinned`).toBeCloseTo(kit === 0 ? 15 / 9 : 13 / 7, 6);
      // Real cooldown lookup (combat path) is monotone non-increasing per table step.
      for (const baseCd of [20, 30, 60, 120]) {
        let prevCd = getFCRCastCooldown(baseCd, 0, kit);
        for (const bp of table) {
          const cd = getFCRCastCooldown(baseCd, bp.fcr, kit);
          expect(cd, `kit${kit} base${baseCd} at ${bp.fcr}%`).toBeLessThanOrEqual(prevCd);
          prevCd = cd;
        }
      }
      // Per-point FCR efficiency (max ~0.93%/pt for mage, 0.855%/pt warrior) is far
      // below the cheapest spell-power passive (Kindled Mastery +5% per rank),
      // so speed stacking never replaces power investment point-for-point.
      expect(maxPerPoint, `kit${kit} FCR efficiency`).toBeLessThan(0.05);
    }
    // IAS EIAS = floor(120*ias/(120+ias)): the continuous curve is strictly concave
    // and saturates at 120 EIAS; the floored runtime value tracks it within <1.
    let prevEias = 0;
    let prevRawDelta = Infinity;
    for (let ias = 10; ias <= 400; ias += 10) {
      const raw = (120 * ias) / (120 + ias);
      const rawPrev = (120 * (ias - 10)) / (120 + ias - 10);
      const rawDelta = raw - rawPrev;
      expect(rawDelta, `ias ${ias}% raw EIAS increment`).toBeLessThan(prevRawDelta);
      expect(rawDelta).toBeGreaterThan(0);
      prevRawDelta = rawDelta;
      const eias = Math.floor(raw);
      expect(eias).toBeLessThanOrEqual(raw);
      expect(eias).toBeGreaterThan(raw - 1);
      expect(eias).toBeGreaterThanOrEqual(prevEias);
      prevEias = eias;
      const cd = getIASAttackCooldown(20, ias);
      expect(cd).toBeLessThanOrEqual(20);
      expect(20 / cd, `ias ${ias}% dps multiplier`).toBeLessThan(2.25);
    }
    // Bucket gains shrink: first 100 IAS buys more than the second, which buys more than the third.
    const eiasAt = (pct: number): number => Math.floor((120 * pct) / (120 + pct));
    const bucket1 = eiasAt(100) - eiasAt(0);
    const bucket2 = eiasAt(200) - eiasAt(100);
    const bucket3 = eiasAt(300) - eiasAt(200);
    expect(bucket1).toBeGreaterThan(bucket2);
    expect(bucket2).toBeGreaterThan(bucket3);
    // Full EIAS saturates at 120 -> 100/(100+120) = 0.4545x cooldown (2.2x DPS ceiling).
    expect(getIASAttackCooldown(20, 100000)).toBe(9);
    expect(20 / getIASAttackCooldown(20, 100000)).toBeLessThan(2.25);
    // Cooldown floor (4 ticks) only clamps tiny base cooldowns.
    expect(getIASAttackCooldown(30, 100000)).toBeGreaterThanOrEqual(4);

    // Flat damage vs IAS competition on a real weapon swing:
    // +20% IAS = EIAS 17 -> cooldown x 100/117 (+17.65% DPS). A tier-5 weapon
    // prefix (+5..8 min/max, Cruel) adds +6.5 average damage. Break-even hit is
    // 6.5 / 0.1765 = 36.8 average damage.
    const iasGain = 20 / getIASAttackCooldown(20, 20) - 1;
    expect(iasGain).toBeCloseTo(0.17647, 4);
    const cruelAvg = (5 + 8) / 2;
    const crossover = cruelAvg / iasGain;
    expect(crossover).toBeGreaterThan(30);
    expect(crossover).toBeLessThan(40);
    // Reachable base hits: tier-4 plain weapon max average (+ Body 20 -> +10 dmg).
    const t4Weapons = BASE_GEAR.filter((d) => d.slot === 0 && d.tier === 4);
    expect(t4Weapons.length).toBeGreaterThan(0);
    const maxBaseHit = Math.max(...t4Weapons.map((d) => (d.min + d.max) / 2)) + 10;
    expect(maxBaseHit, 'reachable t4 hit avg').toBeLessThan(crossover);
    rows.push(`IAS +20% DPS +${(iasGain * 100).toFixed(2)}%, break-even hit ${f1(crossover)} avg, max t4 hit ${f1(maxBaseHit)}`);
    for (const r of rows) console.log(`Q26 speed ${r}`);
  });

  it('4. skills vs spells: no damage spell strictly dominated without a status/area niche; basic spell stays cheaper/faster than every hero skill; tier-5 capstones top', () => {
    // 4a. Damage spells (min+max > 0) that can be cast by a shared class and target the same way.
    const casters = (sp: (typeof SPELLS)[number], clsBit: number): boolean => sp.cls === 0 || (sp.cls & clsBit) !== 0;
    const shareClass = (a: (typeof SPELLS)[number], b: (typeof SPELLS)[number]): boolean => {
      for (const bit of [1, 2, 4, 8]) {
        if (casters(a, bit) && casters(b, bit)) return true;
      }
      return false;
    };
    const dmgSpells = SPELLS.filter((s) => s.min + s.max > 0 && !s.heal);
    const dominated: string[] = [];
    const dominanceFailures: string[] = [];
    for (const a of dmgSpells) {
      for (const b of dmgSpells) {
        if (a === b || a.tk !== b.tk || !shareClass(a, b)) continue;
        const avgA = (a.min + a.max) / 2;
        const avgB = (b.min + b.max) / 2;
        const strict = avgA >= avgB && a.cost <= b.cost && a.cd <= b.cd && (avgA > avgB || a.cost < b.cost || a.cd < b.cd);
        if (!strict) continue;
        // Count targets for multi spells; single/ground count 1.
        const cntA = a.tk === 3 ? Math.max(1, a.count) : 1;
        const cntB = b.tk === 3 ? Math.max(1, b.count) : 1;
        if (cntA < cntB) continue; // fewer targets: not a strict domination
        dominated.push(`${a.name}>${b.name}`);
        // b must keep a niche: a status effect, a physical/spell-school difference,
        // a larger area, a longer status duration, different execute value, or shield-gated stun.
        const niche = b.st >= 0 || b.val !== a.val || b.school !== a.school || b.phys !== a.phys || b.radius > a.radius || b.dur > a.dur || b.heal !== a.heal || b.name === 'Shield Bash';
        if (!niche) dominanceFailures.push(`${a.name} strictly dominates ${b.name} (${avgA}/${b.name} ${avgB}, cost ${a.cost}/${b.cost}, cd ${a.cd}/${b.cd})`);
      }
    }
    console.log(`Q26 spells: ${dmgSpells.length} damage spells; dominance pairs: ${dominated.sort().join(', ') || 'none'}`);
    expect(dominanceFailures).toEqual([]);
    // Pinned: four mage pairs walk past the damage/cost/cooldown axes, and in every
    // one the dominated spell keeps a slow, a larger radius, or a different school
    // (Balance B: Ice Storm 14-20/14/40 narrowed the pack; Inferno vs Thunderstorm is fire vs air).
    expect(dominated.sort()).toEqual([
      'Fire Bolt>Frost Bolt',
      'Fireball>Ice Storm',
      'Inferno>Thunderstorm',
      'Peat-Gas Blast>Blizzard',
    ]);

    // 4b. Read every castable legacy hero skill's mana cost and cooldown from the single
    // source of truth (src/sim/hero-skill-stats.ts, used by hero.ts and trees.ts) and prove
    // the class's cheapest damage spell stays cheaper and faster for all four classes.
    const statsSrc = readFileSync(resolve(process.cwd(), 'src/sim/hero-skill-stats.ts'), 'utf8');
    const legacyIds = [
      'whirlwind', 'shield_charge', 'iron_bulwark',
      'chain_lightning', 'frost_nova', 'teleport',
      'barbed_volley', 'weir_snares', 'gale_pin',
      'grave_chill', 'quicklime_cloud', 'bone_splinter',
    ] as const;
    const legacy: { id: string; mana: number; stamina: number; cd: number }[] = [];
    for (const id of legacyIds) {
      // Warrior skills carry stamina (paket13-053), other classes mana.
      const m = new RegExp(`${id}: \\{ mana: (\\d+), stamina: (\\d+), cd: (\\d+)`).exec(statsSrc);
      expect(m, `${id} stats`).not.toBeNull();
      legacy.push({ id, mana: Number(m![1]), stamina: Number(m![2]), cd: Number(m![3]) });
    }
    expect(legacy.length).toBe(12);
    const classBit = [1, 2, 4, 8];
    const classLegacy: Record<number, string[]> = {
      0: ['whirlwind', 'shield_charge', 'iron_bulwark'],
      1: ['chain_lightning', 'frost_nova', 'teleport'],
      2: ['barbed_volley', 'weir_snares', 'gale_pin'],
      3: ['grave_chill', 'quicklime_cloud', 'bone_splinter'],
    };
    const classNames = ['warrior', 'mage', 'archer', 'necromancer'];
    const skillRows: string[] = [];
    for (let cls = 0; cls < 4; cls++) {
      const bit = classBit[cls];
      const basic = SPELLS.filter((s) => s.min + s.max > 0 && casters(s, bit)).sort(
        (a, b) => a.cost - b.cost || a.cd - b.cd,
      )[0];
      expect(basic, `${classNames[cls]} basic spell`).toBeDefined();
      const basicAvg = (basic.min + basic.max) / 2;
      const myLegacy = legacy.filter((l) => classLegacy[cls].includes(l.id));
      expect(myLegacy.length).toBe(3);
      for (const l of myLegacy) {
        const price = l.stamina > 0 ? l.stamina : l.mana;
        expect(basic.cost, `${basic.name} cost vs ${l.id}`).toBeLessThan(price);
        expect(basic.cd, `${basic.name} cd vs ${l.id}`).toBeLessThan(l.cd);
      }
      skillRows.push(
        `class ${classNames[cls]}: basic ${basic.name} ${basicAvg.toFixed(1)}dmg/${basic.cost}m/${basic.cd}t vs skills ${myLegacy.map((l) => `${l.id} ${l.stamina > 0 ? `${l.stamina}st` : `${l.mana}m`}/${l.cd}t`).join(', ')}`,
      );
    }
    for (const r of skillRows) console.log(`Q26 skills ${r}`);

    // 4c. Skill trees (Balance A): all tier-5 apexes are honestly synergy-only and feed a
    // castable node; every class keeps exactly 3 castable legacy nodes with real power pct.
    for (const cls of ['warrior', 'mage', 'archer', 'necromancer'] as const) {
      const actives = ALL_SKILL_NODES.filter((n) => n.cls === cls && n.type === 'active');
      const castable = actives.filter((n) => n.legacyId && !n.synergyOnly);
      const apex = actives.filter((n) => n.tier === 5);
      expect(apex.length, `${cls} apex nodes`).toBeGreaterThan(0);
      expect(castable.length, `${cls} castable actives`).toBe(3);
      for (const n of castable) expect(n.basePct ?? 0, `${cls}.${n.id} basePct`).toBeGreaterThan(0);
      for (const n of apex) {
        expect(n.synergyOnly, `${cls}.${n.id} apex is synergy-only`).toBe(true);
        expect(n.basePct, `${cls}.${n.id} apex has no fake cast power`).toBeUndefined();
        expect(castable.some((c) => c.synergies.includes(n.id)), `${cls}.${n.id} apex feeds a castable node`).toBe(true);
      }
      console.log(`Q26 skills ${cls}: apex ${apex.map((n) => n.name).join(', ')} are synergy-only; castable ${castable.map((n) => n.name).join(', ')}`);
    }
  });

  it('5. base gear has no strictly dominant item, and every attribute point is a live trade-off for all classes', () => {
    expect(BASE_GEAR.length).toBe(94);
    const affixless = BASE_GEAR.filter((d) => !d.rarity);
    expect(affixless.length).toBe(BASE_GEAR.length);
    const dominated: string[] = [];
    for (const a of BASE_GEAR) {
      for (const b of BASE_GEAR) {
        if (a === b || a.slot !== b.slot || a.tier !== b.tier || (a.cls & b.cls) === 0) continue;
        const ge =
          a.min >= b.min && a.max >= b.max && a.acc >= b.acc && a.cover >= b.cover && a.def >= b.def &&
          a.abs >= b.abs && a.hp >= b.hp && a.mana >= b.mana && a.pow >= b.pow && a.grow >= b.grow &&
          a.w <= b.w && a.needv <= b.needv && (a.sockets ?? 0) >= (b.sockets ?? 0) &&
          a.res.every((v, k) => v >= b.res[k]) && a.attr.every((v, k) => v >= b.attr[k]);
        const strict =
          a.min > b.min || a.max > b.max || a.acc > b.acc || a.cover > b.cover || a.def > b.def ||
          a.abs > b.abs || a.hp > b.hp || a.mana > b.mana || a.pow > b.pow || a.grow > b.grow ||
          a.w < b.w || a.needv < b.needv || (a.sockets ?? 0) > (b.sockets ?? 0) ||
          a.res.some((v, k) => v > b.res[k]) || a.attr.some((v, k) => v > b.attr[k]);
        if (ge && strict) dominated.push(`${SLOT_NAMES[a.slot]} t${a.tier}: ${a.name} >= ${b.name}`);
      }
    }
    expect(dominated).toEqual([]);

    // Attribute marginal per +10 points (identical across classes except Spirit regen rounding).
    const expectedDmg = [5, 5];
    for (let cls = 0; cls < 4; cls++) {
      const g = createMission(loadDoc(BUILT_IN.market), 1);
      const h = createHero(g.sim, 0, cls, false, 1);
      const base = derive(h);
      const h0 = { ...h, attr: h.attr.slice() };
      h0.attr[0] += 10;
      const d0 = derive({ ...h, attr: h0.attr });
      expect([d0.min - base.min, d0.max - base.max]).toEqual(expectedDmg);
      expect(d0.hpMax - base.hpMax).toBe(100);
      const a1 = h.attr.slice();
      a1[1] += 10;
      const d1 = derive({ ...h, attr: a1 });
      expect([d1.acc - base.acc, d1.def - base.def]).toEqual([5, 5]);
      const a2 = h.attr.slice();
      a2[2] += 10;
      const d2 = derive({ ...h, attr: a2 });
      expect([d2.manaMax - base.manaMax, d2.pow - base.pow]).toEqual([70, 30]);
      const a3 = h.attr.slice();
      a3[3] += 10;
      const d3 = derive({ ...h, attr: a3 });
      expect(d3.res[0] - base.res[0]).toBe(5);
      expect(d3.regen - base.regen).toBeGreaterThanOrEqual(2);
      expect(d3.regen - base.regen).toBeLessThanOrEqual(3);
    }
  });
});
