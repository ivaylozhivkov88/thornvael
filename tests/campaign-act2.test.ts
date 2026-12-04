import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { newProgress, parseCampaign } from '../src/campaign';
import { applyCarryover, extractCarryover } from '../src/carryover';
import { loadDoc, type MapDoc, migrate, validate } from '../src/mapdoc';
import { createMission, type MissionGame } from '../src/mission';
import { Kind } from '../src/sim/combat';
import { createHero } from '../src/sim/hero';
import { spawnTileForZone, zoneOf } from '../src/world-zones';

interface ZoneEntry {
  id: string;
}

const _ACT2_WORLD = 'act2-world.map.json';
const ACT2_ZONES: ZoneEntry[] = [
  'm12',
  'm13',
  'm14',
  'm15',
  'm16',
  'm17',
  'm18',
  'm19',
  'm20',
  'm21',
  'm22',
  'm23',
].map((id) => ({ id }));

const rawWorld = JSON.parse(
  readFileSync(new URL('../src/worlds/act2-world.map.json', import.meta.url), 'utf8'),
) as MapDoc;

function start(seed = 1): MissionGame {
  const g = createMission(loadDoc(rawWorld), seed);
  createHero(g.sim, 0, 0, false, 1);
  return g;
}

function run(g: MissionGame, ticks: number): void {
  for (let t = 0; t < ticks; t++) g.sim.step([...g.ai.commands(g.sim)]);
}

const reservedCount = (g: MissionGame): number =>
  [...Array(g.sim.count).keys()].filter((u) => u !== 0 && g.sim.team[u] === 0 && g.sim.hidden[u]).length;

// Act II ships on the single stitched act2-world map; per-mission files are gone.
describe('campaign Act II on the stitched act2-world map (m12–m23)', () => {
  it('the act map validates, has every zone, and keeps 18+ dormant carryover slots', () => {
    const doc = migrate(rawWorld);
    expect(validate(doc)).toEqual([]);
    expect(doc.units.length).toBeLessThanOrEqual(768);
    expect(doc.units.filter((u) => !u.dormant).length).toBeLessThanOrEqual(300);
    expect(doc.units[0].kind).toBe(Kind.Hero);
    expect(doc.units[0].team).toBe(0);
    for (const entry of ACT2_ZONES) expect(() => zoneOf(doc, entry.id), entry.id).not.toThrow();

    expect(doc.text.title).toBeTruthy();
    expect(doc.text.body).toBeTruthy();
    expect(doc.text['obj.0']).toBeTruthy();
    expect(doc.text.win).toBeTruthy();
    expect(doc.text['fail.1']).toBeTruthy();

    const g = start();
    const forHire = new Set(g.sim.towns.flatMap((t) => (t.def.mercs ?? []).map((m) => m.unit)));
    expect(reservedCount(g) - forHire.size).toBeGreaterThanOrEqual(18);
  });

  it('Act II preserves a deterministic sim.hash() and loses on hero death', () => {
    const a = start(7);
    const b = start(7);
    run(a, 60);
    run(b, 60);
    expect(a.sim.hash()).toBe(b.sim.hash());

    const d = start(7);
    for (let i = 0; i < d.sim.count; i++) if (i !== 0) d.sim.cb.hp[i] = 0;
    d.sim.cb.hp[0] = 0;
    d.sim.cb.recount(d.sim.team);
    run(d, 10);
    expect(d.sim.script!.st.status).toBe(2);
    expect(d.sim.script!.st.cause).toBe(1);
  });

  it('carryover places a full 18-mercenary squad cleanly into Act II', () => {
    const campaign = parseCampaign(
      JSON.parse(readFileSync(new URL('../public/data/campaign.json', import.meta.url), 'utf8')),
    );
    const p = newProgress(campaign, 1);
    const source = start();
    const activated = new Set<number>();
    for (let u = 1; u < source.sim.count && activated.size < 18; u++) {
      if (
        source.sim.team[u] === 0 &&
        source.sim.hidden[u] &&
        !source.sim.towns.flatMap((t) => (t.def.mercs ?? []).map((m) => m.unit)).includes(u)
      ) {
        source.sim.hidden[u] = 0;
        activated.add(u);
      }
    }
    // The stitched world also carries the town's visible guards; bench them so the squad is exactly
    // the 18 mercenaries activated above, then check that all of them fit the next node's reserves.
    for (let u = 1; u < source.sim.count; u++) {
      if (source.sim.team[u] === 0 && !source.sim.hidden[u] && !activated.has(u)) source.sim.hidden[u] = 1;
    }
    const co = extractCarryover(source.sim, p, 1);
    expect(co.mercs.length).toBe(18);

    const g = start();
    const placed = applyCarryover(g.sim, co);
    expect(placed).toBe(18);
    expect(g.sim.town.reserveMercs ?? []).toEqual([]);
  });
});

describe('campaign Act II zone behaviour on act2-world', () => {
  it.each(ACT2_ZONES)('%s starts dormant and its pack wakes when the hero enters', (entry) => {
    const g = start();
    const doc = g.loaded.doc;
    const zone = zoneOf(doc, entry.id);
    const group = g.loaded.def.groups[zone.group];
    expect(group?.length, `${entry.id} group ${zone.group}`).toBeGreaterThan(0);
    expect(
      group.every((u) => g.sim.hidden[u]),
      `${entry.id} starts dormant`,
    ).toBe(true);

    const tile = spawnTileForZone(doc, entry.id);
    g.sim.place(0, tile.x, tile.y);
    run(g, 10);
    expect(
      group.every((u) => !g.sim.hidden[u]),
      `${entry.id} wakes`,
    ).toBe(true);
    expect(g.sim.script!.st.status).toBe(0);
  });

  it('every mission zone carries a living pack of foes', () => {
    const g = start();
    for (const entry of ACT2_ZONES) {
      const zone = zoneOf(g.loaded.doc, entry.id);
      const foes = [...Array(g.sim.count).keys()].filter(
        (i) => g.sim.team[i] !== 0 && g.loaded.doc.units[i].group === zone.group,
      );
      expect(foes.length, `${entry.id} foes`).toBeGreaterThan(0);
    }
  });
});
