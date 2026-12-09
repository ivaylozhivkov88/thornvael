import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import './setup';
import type { GameMap } from '../src/map';
import type { Scenario } from '../src/sim/bot';
import { Kind } from '../src/sim/combat';
import { createHero } from '../src/sim/hero';
import { applyDynamicSessionRespawn } from '../src/sim/respawn';
import { Sim } from '../src/sim/sim';
import { getSuperUniqueById, getSuperUniquesForAct } from '../src/sim/super-uniques';
import type { ZoneObjective } from '../src/zone-objectives';

const ROOT = resolve(__dirname, '..');

interface WorldDoc {
  zones?: { id: string; objective?: ZoneObjective }[];
}

function readWorld(act: 1 | 2): WorldDoc {
  return JSON.parse(readFileSync(resolve(ROOT, 'src', 'worlds', `act${act}-world.map.json`), 'utf8')) as WorldDoc;
}

/** Every Super-Unique id a world map places by hand through a zone objective. */
function authoredSuIds(doc: WorldDoc): string[] {
  const ids: string[] = [];
  for (const zone of doc.zones ?? []) {
    const su = zone.objective?.su;
    if (su) ids.push(su);
  }
  return ids;
}

const ACT1_AUTHORED = authoredSuIds(readWorld(1));
const ACT2_AUTHORED = authoredSuIds(readWorld(2));

function createTestMap(w = 48, h = 48): GameMap {
  return {
    w,
    h,
    terrain: new Uint8Array(w * h),
    height: new Uint8Array(w * h),
    blocked: new Uint8Array(w * h),
    objects: [],
    light: new Uint8Array(w * h).fill(220),
  };
}

/** Three 3-unit monster packs plus a hero — enough leaders for the 2-Super-Unique cap. */
function buildSim(): { sim: Sim; scenario: Scenario } {
  const map = createTestMap();
  const teams = [0, 1, 1, 1, 1, 1, 1, 1, 1, 1];
  const kinds = [
    Kind.Hero,
    Kind.Gnoll,
    Kind.Gnoll,
    Kind.Gnoll,
    Kind.Gnoll,
    Kind.Gnoll,
    Kind.Gnoll,
    Kind.Gnoll,
    Kind.Gnoll,
    Kind.Gnoll,
  ];
  const sim = new Sim(map, 1, teams, { kinds, combat: true });
  createHero(sim, 0, 0, false, 1);
  const scenario: Scenario = {
    teams,
    kinds,
    tiles: teams.map((_, idx) => [5 + idx * 2, 10] as [number, number]),
    packs: [
      { ids: [1, 2, 3], x: 8, y: 10, hunting: false, calm: 0 },
      { ids: [4, 5, 6], x: 14, y: 10, hunting: false, calm: 0 },
      { ids: [7, 8, 9], x: 20, y: 10, hunting: false, calm: 0 },
    ],
  };
  scenario.tiles.forEach(([x, y], i) => sim.place(i, x, y));
  return { sim, scenario };
}

function respawnIds(act: 1 | 2, seed: number, authored: readonly string[]): string[] {
  const { sim, scenario } = buildSim();
  const res = applyDynamicSessionRespawn(sim, scenario, seed, 'respawn-su-test', act, 0, authored);
  return res.superUniques;
}

describe('Dynamic respawn never duplicates a hand-placed Super-Unique', () => {
  it('reads the authored Super-Unique ids from the Act I and Act II world maps', () => {
    // Guard the fixtures themselves: both worlds must actually place named Super-Uniques.
    expect(ACT1_AUTHORED).toContain('bramblefist-oakhulk');
    expect(ACT2_AUTHORED.sort()).toEqual(
      ['arc-carapace-vekor', 'ash-embalmer-khepri', 'crimson-prowler-zara', 'venomscale-ssorath'].sort(),
    );
    for (const [act, ids] of [
      [1, ACT1_AUTHORED],
      [2, ACT2_AUTHORED],
    ] as const) {
      for (const id of ids) {
        const def = getSuperUniqueById(id);
        expect(def, `authored Super-Unique ${id} resolves`).toBeTruthy();
        expect(def!.act, `${id} belongs to Act ${act}`).toBe(act);
      }
    }
    // Both Act I hunts that used to be rolled at random are hand-placed too, so they must leave the pool.
    expect(getSuperUniquesForAct(1).map((su) => su.id)).toEqual(
      expect.arrayContaining(['bramblefist-oakhulk', 'pyre-chanter-malgath']),
    );
  });

  it('never rolls an authored Super-Unique name into a random pack (Act I, 60 seeds)', () => {
    expect(ACT1_AUTHORED.length).toBeGreaterThan(0);
    for (let seed = 1; seed <= 60; seed++) {
      const ids = respawnIds(1, seed, ACT1_AUTHORED);
      expect(ids.length).toBe(2);
      for (const id of ids) {
        expect(ACT1_AUTHORED, `seed ${seed} respawned authored ${id}`).not.toContain(id);
      }
    }
  });

  it('still rolls every Super-Unique that has no authored place (Act I, 40 seeds)', () => {
    const remaining = getSuperUniquesForAct(1)
      .map((su) => su.id)
      .filter((id) => !ACT1_AUTHORED.includes(id));
    expect(remaining.length).toBe(2);

    const seen = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) for (const id of respawnIds(1, seed, ACT1_AUTHORED)) seen.add(id);

    // Two picks out of a two-name pool: both must come up, and nothing authored may.
    expect([...seen].sort()).toEqual([...remaining].sort());
    for (const id of seen) expect(ACT1_AUTHORED).not.toContain(id);
  });

  it('leaves Act II with no random Super-Unique at all (all four are authored), unlike without the filter', () => {
    expect(ACT2_AUTHORED.length).toBe(4);
    for (let seed = 1; seed <= 30; seed++) {
      expect(respawnIds(2, seed, ACT2_AUTHORED)).toEqual([]);
      // Without the authored list the same seed would have rolled two of them — the old defect.
      const unfiltered = respawnIds(2, seed, []);
      expect(unfiltered.length).toBe(2);
      for (const id of unfiltered) expect(ACT2_AUTHORED).toContain(id);
    }
  });
});
