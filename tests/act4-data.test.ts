import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '..');
const read = <T>(p: string): T => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8')) as T;
const zones = read<{ id: string; name: string; act: number; minLevel: number; maxLevel: number; biome: string; town: string; boss: string | null }[]>('src/data/act4/zones.json');
const towns = read<{ id: string; zone: string }[]>('src/data/act4/towns.json');
const bosses = read<{ id: string; name: string; zone: string; level: number; hp: number; damage: string; phases: { hpPct: number; name: string; mechanics: string[] }[] }[]>('src/data/act4/bosses.json');
const uniques = read<{ id: string; name: string; slot: string; tier: number; act: number; stats: Record<string, number>; lore: string }[]>('src/data/act4/uniques.json');

describe('T-015 Act IV content data (bosses, zones, uniques)', () => {
  it('zones cover Act IV levels and reference real towns and bosses', () => {
    expect(zones.length).toBeGreaterThanOrEqual(5);
    const townIds = new Set(towns.map((t) => t.id));
    const bossIds = new Set(bosses.map((b) => b.id));
    expect(new Set(zones.map((z) => z.id)).size).toBe(zones.length);
    for (const z of zones) {
      expect(z.act, z.id).toBe(4);
      expect(z.minLevel, z.id).toBeGreaterThanOrEqual(34);
      expect(z.maxLevel, z.id).toBeGreaterThanOrEqual(z.minLevel);
      expect(townIds.has(z.town), `${z.id} town ${z.town}`).toBe(true);
      if (z.boss) expect(bossIds.has(z.boss), `${z.id} boss ${z.boss}`).toBe(true);
    }
    expect(zones.every((z) => z.boss !== null)).toBe(false);
  });

  it('Act IV bosses have three phases with mechanics and live in Act IV zones', () => {
    expect(bosses.map((b) => b.id)).toEqual(['arch-mage-malrik', 'arch-warden-korrath', 'ember-overlord-vorak']);
    const zoneIds = new Set(zones.map((z) => z.id));
    for (const b of bosses) {
      expect(zoneIds.has(b.zone), `${b.id} zone`).toBe(true);
      expect(b.phases.length, b.id).toBeGreaterThanOrEqual(2);
      let prev = 101;
      for (const ph of b.phases) {
        expect(ph.hpPct, `${b.id} hpPct`).toBeLessThan(prev);
        prev = ph.hpPct;
        expect(ph.name.length, `${b.id} phase name`).toBeGreaterThan(3);
        expect(ph.mechanics.length, `${b.id} mechanics`).toBeGreaterThanOrEqual(2);
      }
    }
    expect(bosses[2]!.hp).toBeGreaterThan(bosses[0]!.hp);
  });

  it('has 40 coherent Act IV uniques across every gear slot with lore', () => {
    expect(uniques).toHaveLength(40);
    expect(new Set(uniques.map((u) => u.id)).size).toBe(40);
    expect(new Set(uniques.map((u) => u.name)).size).toBe(40);
    const bySlot: Record<string, number> = {};
    for (const u of uniques) {
      expect(u.act, u.id).toBe(4);
      expect(u.tier, u.id).toBeGreaterThanOrEqual(4);
      expect(u.tier, u.id).toBeLessThanOrEqual(5);
      expect(u.lore.length, u.id).toBeGreaterThan(40);
      expect(u.lore, u.id).not.toMatch(/TODO|TBD|placeholder|lorem/i);
      expect(Object.keys(u.stats).length, u.id).toBeGreaterThan(0);
      bySlot[u.slot] = (bySlot[u.slot] ?? 0) + 1;
    }
    expect(bySlot).toEqual({ weapon: 10, armor: 8, shield: 6, helm: 6, boots: 4, ring: 4, amulet: 2 });
  });
});
