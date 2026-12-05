import { describe, expect, it } from 'vitest';
import { parseCampaign, type Campaign } from '../src/campaign';
import { applyCarryover, extractCarryover, type CarryoverState } from '../src/carryover';
import { newRecord, parseRecord } from '../src/flow';
import { loadDoc } from '../src/mapdoc';
import { createMission, type MissionGame } from '../src/mission';
import { MERC_CAP, partyMercIds } from '../src/party';
import { Kind } from '../src/sim/combat';
import { createHero, startState } from '../src/sim/hero';
import type { Sim } from '../src/sim/sim';
import { townCommand } from '../src/sim/town';
import { extractSquadMembers } from '../src/ui/squad-bar';
import { zoneOf } from '../src/world-zones';
import { readFileSync } from 'node:fs';

const act1Raw = JSON.parse(readFileSync('src/worlds/act1-world.map.json', 'utf8'));

function startAct1(co?: CarryoverState): MissionGame {
  const g = createMission(loadDoc(act1Raw), 1);
  createHero(g.sim, 0, 0, false, 1);
  if (co) applyCarryover(g.sim, co);
  g.sim.cb.gold[0] = 100_000;
  return g;
}

function partyCount(sim: Sim): number {
  const mercs = partyMercIds(sim).length;
  return (sim.hero && !sim.hidden[sim.hero.id] ? 1 : 0) + Math.min(mercs, MERC_CAP);
}

function hireTavern(g: MissionGame, v: number): void {
  g.sim.town.inside = 0; // inside the first town's tavern
  townCommand(g.sim, { type: 'town', op: 'hire', town: 0, v });
}

const progress = (): CarryoverState['progress'] =>
  ({ node: 'm01-blood-at-the-ford', completed: [], unlocked: [], townVisits: 0, difficulty: 1 });

describe('party membership', () => {
  it('counts only the hero after sweeping every m01 zone of the Act I world', () => {
    const g = startAct1();
    const sim = g.sim;
    for (const id of ['m01-outskirts', 'm01-willows', 'm01-ford', 'm01-granary', 'm01-bluff', 'm01-warcamp']) {
      const z = zoneOf(g.loaded.doc, id);
      sim.place(0, z.x + Math.floor(z.w / 2), z.y + Math.floor(z.h / 2));
      for (let t = 0; t < 10; t++) sim.step([]);
      expect(extractSquadMembers(sim, new Set()).totalCount, id).toBe(1);
      expect(partyMercIds(sim), id).toEqual([]);
    }
  });

  it('never treats a mission\'s ambient allies as party or carryover mercenaries', () => {
    const raw = JSON.parse(readFileSync('src/missions/m08-alder-bridge.map.json', 'utf8'));
    const g = createMission(loadDoc(raw), 1);
    createHero(g.sim, 0, 0, false, 1);
    // m08 starts with two allied soldiers (units 19, 20) that are not authored party slots.
    expect(g.sim.team[19]).toBe(0);
    expect(g.sim.hidden[19]).toBe(0);
    expect(extractSquadMembers(g.sim, new Set()).totalCount).toBe(1);
    const co = extractCarryover(g.sim, progress(), 1);
    expect(co.mercs).toEqual([]);
  });
});

describe('one-mercenary tavern cap', () => {
  it('does not hire a second mercenary while a carried mercenary holds the slot', () => {
    // First mission: hire one mercenary, then hand it over.
    const first = startAct1();
    hireTavern(first, 0);
    expect(partyMercIds(first.sim)).toHaveLength(1);
    let co = extractCarryover(first.sim, progress(), 1);
    expect(co.mercs).toHaveLength(1);

    // Every following visit starts with the carried mercenary. The old bug let the tavern
    // hire one more each time, so the squad grew by one per town visit.
    for (let visit = 0; visit < 8; visit++) {
      const g = startAct1(co);
      expect(partyMercIds(g.sim)).toHaveLength(1);
      const goldBefore = g.sim.cb.gold[0];
      hireTavern(g, 0);
      hireTavern(g, 1);
      expect(g.sim.cb.gold[0], `visit ${visit}`).toBe(goldBefore);
      expect(partyMercIds(g.sim), `visit ${visit}`).toHaveLength(1);
      expect(partyCount(g.sim), `visit ${visit}`).toBe(2); // hero + the one carried mercenary
      co = extractCarryover(g.sim, progress(), 1);
      expect(co.mercs.length, `visit ${visit}`).toBeLessThanOrEqual(MERC_CAP);
    }
  });
});

describe('healing old saves', () => {
  const campaign = parseCampaign(
    JSON.parse(readFileSync(new URL('../public/data/campaign.json', import.meta.url), 'utf8')),
  ) as Campaign;

  it('trims extra mercenaries from a campaign record on read', () => {
    const rec = newRecord(campaign, { cls: 0, female: false }, 1);
    rec.carry = {
      hero: startState(0, 0, false, 1),
      mercs: [
        { kind: Kind.Warrior, hpPct: 100 },
        { kind: Kind.Warrior, hpPct: 100 },
        { kind: Kind.Archer, hpPct: 100 },
      ],
      gold: 100,
      shopSeed: 1,
      progress: rec.progress,
    };
    const healed = parseRecord(JSON.parse(JSON.stringify(rec)));
    expect(healed?.carry?.mercs).toHaveLength(MERC_CAP);
  });
});
