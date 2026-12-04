import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { monsterFamilyById } from '../src/sim/data';
import { CombatState } from '../src/sim/combat';
import { getMonsterRank } from '../src/sim/hero';
import type { Sim } from '../src/sim/sim';
import { getSuperUniqueById } from '../src/sim/super-uniques';

const ROOT = resolve(__dirname, '..');
const CONTENT = resolve(ROOT, 'public', 'data', 'content');

interface WorldUnit {
  kind: number;
  team: number;
  group?: number;
  family?: string;
  tier?: number;
  bossMods?: string[];
}

const world = JSON.parse(readFileSync(resolve(ROOT, 'src', 'worlds', 'act1-world.map.json'), 'utf8')) as {
  units: WorldUnit[];
};
const read = <T>(file: string): T => JSON.parse(readFileSync(resolve(CONTENT, file), 'utf8')) as T;

const bosses = read<Record<string, { pre_fight: unknown[]; death_scene: unknown[] }>>('bosses.json');
const dialogue = read<Array<{ boss: string; intro: string; death_line?: string }>>('boss-dialogue.json');
const uniques = [
  ...read<Array<{ id: string; drop_from?: string }>>('uniques.json'),
  ...read<Array<{ id: string; drop_from?: string }>>('uniques-2.json'),
  ...read<Array<{ id: string; drop_from?: string }>>('uniques-3.json'),
];

/** Each story boss, the zone it must dominate and the unit index authored for it. */
const ENCOUNTERS = [
  { id: 'grok-tar', group: 1007, zone: 'm01-warcamp' },
  { id: 'mordred-the-ashen', group: 1010, zone: 'm04' },
  { id: 'krag-ironhide', group: 1015, zone: 'm09' },
  { id: 'velen', group: 1017, zone: 'm11' },
] as const;

const rankOf = (unit: WorldUnit): string => {
  const cb = new CombatState(
    1,
    [unit.kind],
    Uint8Array.from([unit.team]),
    1,
    [unit.tier ?? 1],
    [unit.family ?? ''],
    [unit.bossMods ?? []],
  );
  return getMonsterRank({ cb } as unknown as Sim, 0);
};

describe('P2-6 Act I monster families and named boss encounters', () => {
  it('gives every m02/m03/m04 unit a real monster family', () => {
    const groups = new Set([1008, 1009, 1010]);
    const foes = world.units.filter((u) => u.team === 1 && u.group !== undefined && groups.has(u.group));
    expect(foes.length).toBeGreaterThan(0);
    const missing = foes.filter((u) => !u.family || !monsterFamilyById(u.family));
    expect(missing).toHaveLength(0);
  });

  it.each(ENCOUNTERS)('places $id exactly once in $zone as a named boss', ({ id, group }) => {
    const inZone = world.units.filter((u) => u.team === 1 && u.group === group);
    const hero = inZone.filter((u) => u.family === id);
    expect(hero).toHaveLength(1);

    const unit = hero[0];
    expect(rankOf(unit)).toBe('boss');
    expect(monsterFamilyById(id)).toBeDefined();
    expect(getSuperUniqueById(id)?.name.length).toBeGreaterThan(0);
  });

  it.each(ENCOUNTERS)('$id outlasts every non-boss in its zone (rank boss, boss weight)', ({ id, group }) => {
    const unit = world.units.find((u) => u.team === 1 && u.family === id)!;
    expect(unit.bossMods).toContain('boss');

    const hpOf = (u: WorldUnit): number =>
      new CombatState(1, [u.kind], Uint8Array.from([u.team]), 1, [u.tier ?? 1], [u.family ?? ''], [u.bossMods ?? []])
        .hpMax[0];
    const actBossFamilies = new Set(Object.keys(bosses));
    const rivals = world.units.filter(
      (u) =>
        u.team === 1 &&
        u.group === group &&
        u.family !== id &&
        !(u.family && (getSuperUniqueById(u.family) || actBossFamilies.has(u.family))),
    );
    expect(rivals.length).toBeGreaterThan(0);
    expect(hpOf(unit)).toBeGreaterThan(Math.max(...rivals.map(hpOf)));
  });

  it.each(ENCOUNTERS)('gives $id a gothic pre-fight scene and a death scene', ({ id }) => {
    const boss = bosses[id];
    expect(boss, `missing bosses.json entry for ${id}`).toBeDefined();
    expect(boss!.pre_fight.length).toBeGreaterThanOrEqual(2);
    expect(boss!.death_scene.length).toBeGreaterThanOrEqual(2);

    const lines = dialogue.find((d) => d.boss === id);
    expect(lines, `missing boss-dialogue entry for ${id}`).toBeDefined();
    expect(lines!.intro.length).toBeGreaterThan(20);
    expect(lines!.death_line?.length ?? 0).toBeGreaterThan(10);
  });

  it.each(ENCOUNTERS)('gives $id a unique drop', ({ id }) => {
    const drops = uniques.filter((u) => u.drop_from === id);
    expect(drops.length).toBeGreaterThanOrEqual(1);
  });
});
