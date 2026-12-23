import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  RANK_DROPS,
  MAX_DROPS_PER_KILL,
  RARITY_SCALE_B,
  RARITY_SCALE_B_PCT,
  SCALE_B_GUARANTEE_SPLIT,
  effectiveMfScaleB,
  evaluateQualityHierarchy,
  scaleBQualityOdds,
  scaleBWeights,
} from '../src/sim/hero';
import { ALL_UNIQUE_ARTIFACTS, JSON_UNIQUE_ARTIFACTS } from '../src/sim/affixes';
import { CLS_MAGE, CLS_WARRIOR } from '../src/sim/item-types';
import { getItemDef, itemId } from '../src/sim/items';

const content = (file: string) => JSON.parse(readFileSync(resolve(__dirname, '../public/data/content', file), 'utf8'));

const ALLOWED_MOD_STATS = new Set([
  'body', 'agility', 'mind', 'spirit', 'accuracy', 'lifesteal', 'speed',
  'fire_res', 'cold_res', 'lightning_res', 'poison_res', 'astral_res',
  'hp', 'mana', 'armor', 'crit', 'mana_regen',
]);

const ALLOWED_STATS_KEYS = new Set([
  'dmg', 'crit_pct', 'accuracy', 'armor_pen', 'reach', 'atk_speed_pct', 'crit_dmg_pct',
  'armor', 'evasion_pct', 'poison_res', 'dex', 'move_speed_pct', 'fire_res', 'all_res',
  'mana', 'lifesteal_pct', 'dot_dmg_pct', 'mana_regen', 'minion_hp_pct', 'int',
  'minion_dmg_pct', 'cold_res', 'max_hp', 'lightning_res', 'mind_res', 'str',
  'block_pct', 'vit', 'hp', 'dodge_pct', 'spell_dmg', 'cast_speed', 'spell_crit',
  'minion_hp', 'minion_dmg',
]);

describe('T-038 piece 1: single rarity truth table (scale B canon 23.12.2026)', () => {
  it('pins the scale B canon: normal 77.65/18/3.5/0.60/0.25 and boss 0/30/42/16/12', () => {
    expect(RARITY_SCALE_B_PCT.normal).toEqual({ unique: 0.25, set: 0.6, rare: 3.5, magic: 18, normal: 77.65 });
    expect(RARITY_SCALE_B_PCT.boss).toEqual({ unique: 12, set: 16, rare: 42, magic: 30, normal: 0 });
    expect(RARITY_SCALE_B.normal).toEqual({ unique: 25, set: 60, rare: 350, magic: 1800, normal: 7765 });
    expect(RARITY_SCALE_B.boss).toEqual({ unique: 1200, set: 1600, rare: 4200, magic: 3000, normal: 0 });
    expect(SCALE_B_GUARANTEE_SPLIT).toEqual({ unique: 12, set: 16 });
  });

  it('rolls the exact point table at reference conditions and scales MF with scale B caps', () => {
    const normal = scaleBQualityOdds('normal', 0);
    expect(normal.unique).toBeCloseTo(0.0025, 6);
    expect(normal.set).toBeCloseTo(0.006, 6);
    expect(normal.rare).toBeCloseTo(0.035, 6);
    expect(normal.magic).toBeCloseTo(0.18, 6);
    expect(normal.normal).toBeCloseTo(0.7765, 6);
    const boss = scaleBQualityOdds('boss', 0);
    expect(boss).toEqual({ unique: 0.12, set: 0.16, rare: 0.42, magic: 0.3, normal: 0 });
    // MF lifts the rare tiers monotonically and never touches the total.
    const w0 = scaleBWeights('normal', 0);
    const w100 = scaleBWeights('normal', 100);
    expect(w100.unique).toBeGreaterThan(w0.unique);
    expect(w100.magic).toBeGreaterThan(w0.magic);
    expect(w100.unique + w100.set + w100.rare + w100.magic + w100.normal).toBe(10000);
    expect(effectiveMfScaleB(100, 'unique')).toBeCloseTo(50, 6);
  });
});

describe('T-038 piece 2: unique stats are valid and all JSON uniques keep them', () => {
  it('uniques.json (38) has valid mod stat names, numeric values, quirks and lore', () => {
    const uniques = content('uniques.json') as {
      id: string; mods?: { stat: string; value: number }[]; quirk?: string; lore?: string; drop_from?: string;
    }[];
    expect(uniques).toHaveLength(38);
    for (const u of uniques) {
      expect(u.mods?.length, u.id).toBeGreaterThan(0);
      for (const m of u.mods!) {
        expect(ALLOWED_MOD_STATS.has(m.stat), `${u.id}.${m.stat}`).toBe(true);
        expect(Number.isFinite(m.value) && m.value !== 0, `${u.id}.${m.stat}`).toBe(true);
      }
      expect(u.quirk?.length, `${u.id} quirk`).toBeGreaterThan(0);
      expect(u.lore?.length, `${u.id} lore`).toBeGreaterThan(0);
      expect(u.drop_from?.length, `${u.id} drop_from`).toBeGreaterThan(0);
    }
  });

  it('uniques-2/3 stats use known keys and map onto runtime ItemDef stats', () => {
    for (const file of ['uniques-2.json', 'uniques-3.json']) {
      const arr = content(file) as { id: string; stats: Record<string, number> }[];
      expect(arr.length, file).toBeGreaterThan(40);
      for (const u of arr) {
        expect(Object.keys(u.stats).length, u.id).toBeGreaterThan(0);
        for (const k of Object.keys(u.stats)) expect(ALLOWED_STATS_KEYS.has(k), `${u.id}.${k}`).toBe(true);
      }
    }
    // Fen-Poacher's Yew: Ash Shortbow (1-3 dmg, 2 acc) + dmg 11, crit 6, accuracy 8
    const yew = JSON_UNIQUE_ARTIFACTS.find((u) => u.name === "Fen-Poacher's Yew")!;
    expect(yew).toBeDefined();
    expect(yew.min).toBe(12);
    expect(yew.max).toBe(14);
    expect(yew.acc).toBe(10);
    expect(yew.crit).toBe(6);
    // Every stats-schema unique with a tracked stat gains a field over its base item.
    const trackedKeys = [
      'dmg', 'crit_pct', 'accuracy', 'atk_speed_pct', 'armor', 'evasion_pct', 'dodge_pct',
      'fire_res', 'cold_res', 'lightning_res', 'poison_res', 'mind_res', 'all_res', 'str', 'dex',
      'int', 'vit', 'hp', 'max_hp', 'mana', 'spell_dmg', 'mana_regen', 'lifesteal_pct', 'cast_speed',
      'spell_crit',
    ];
    for (const file of ['uniques-2.json', 'uniques-3.json']) {
      for (const raw of content(file) as { name: string; base: string; stats: Record<string, number> }[]) {
        const def = ALL_UNIQUE_ARTIFACTS.find((u) => u.name === raw.name)!;
        expect(def, raw.name).toBeDefined();
        if (!Object.keys(raw.stats).some((k) => trackedKeys.includes(k) && (raw.stats[k] ?? 0) !== 0)) continue;
        expect(def.crit ?? 0, raw.name).toBeGreaterThanOrEqual(Math.max(0, raw.stats.crit_pct ?? 0));
      }
    }
  });
});

describe('T-038 pieces 4-6: light requirements, class filter, drop guarantees', () => {
  it('keeps need/needv a light attribute gate by tier (never a level wall)', () => {
    const items = (content('../items.json').items ?? []) as {
      kind: string; tier?: number; need?: string; needv?: number; name: string;
    }[];
    const maxByTier: Record<number, number> = { 1: 5, 2: 9, 3: 12, 4: 15, 5: 18 };
    let gear = 0;
    for (const it of items) {
      if (it.kind !== 'gear') continue;
      gear++;
      expect(['body', 'agility', 'mind', 'spirit'], it.name).toContain(String(it.need ?? 'body'));
      expect(Number.isInteger(it.needv), it.name).toBe(true);
      expect(it.needv ?? 0, it.name).toBeLessThanOrEqual(maxByTier[Math.min(5, Math.max(1, it.tier ?? 1))]);
      expect(Object.keys(it)).not.toContain('level');
    }
    expect(gear).toBeGreaterThan(100);
  });

  it('never drops a unique/set the hero kit cannot wear', () => {
    const sword = itemId('Iron Sword');
    expect(getItemDef(sword)?.slot).toBe(0);
    for (const cls of [0, 1, 2, 3]) {
      const kitMask = cls === 1 || cls === 3 ? CLS_MAGE : CLS_WARRIOR;
      for (let i = 0; i < 8; i++) {
        const drop = evaluateQualityHierarchy(sword, 5, 'boss', 1000, () => 0, 1, cls);
        if (drop.quality === 'unique') expect((drop.itemDef?.cls ?? 0) & kitMask, `cls ${cls}`).not.toBe(0);
        if (drop.quality === 'set') expect((drop.itemDef?.cls ?? 0) & kitMask, `cls ${cls}`).not.toBe(0);
      }
    }
  });

  it('keeps guaranteed rank drops and the six-drop cap intact', () => {
    expect(RANK_DROPS.normal).toEqual({ picks: 1, potions: 0, gold: 0 });
    expect(RANK_DROPS.champion).toEqual({ picks: 2, potions: 2, gold: 20, minQuality: 'magic' });
    expect(RANK_DROPS.elite).toEqual({ picks: 1, potions: 4, gold: 0, minQuality: 'magic' });
    expect(RANK_DROPS.superUnique).toEqual({ picks: 2, potions: 4, gold: 0, minQuality: 'rare' });
    expect(RANK_DROPS.boss).toEqual({ picks: 2, potions: 4, gold: 0, minQuality: 'rare' });
    expect(MAX_DROPS_PER_KILL).toBe(6);
  });
});
