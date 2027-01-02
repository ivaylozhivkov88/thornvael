import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { createMission } from '../src/mission';
import { Elem, strike } from '../src/sim/combat';
import { createHero } from '../src/sim/hero';
import { FP } from '../src/sim/path';
import {
  MERC_BONDS,
  MERC_ROSTER_NAMES,
  activeMercBonds,
  bondStatusForUnit,
  bondsForMercIndex,
  mercBondBetween,
  mercBondDamageMult,
  mercRosterIndex,
  rivalInParty,
} from '../src/sim/mercenary-bonds';
import { extractSquadMembers } from '../src/ui/squad-bar';

const act1Raw = JSON.parse(readFileSync('src/worlds/act1-world.map.json', 'utf8'));

describe('mercenary bonds (Q33)', () => {
  it('has symmetric friendship and rivalry for the four tavern mercenaries', () => {
    expect(MERC_ROSTER_NAMES).toHaveLength(4);
    expect(MERC_BONDS.filter((b) => b.kind === 'friend')).toHaveLength(3);
    expect(MERC_BONDS.filter((b) => b.kind === 'rival')).toHaveLength(3);
    for (let i = 0; i < 4; i++) {
      const rows = bondsForMercIndex(i);
      expect(rows.some((r) => r.kind === 'friend'), `${MERC_ROSTER_NAMES[i]} has a friend`).toBe(true);
      expect(rows.some((r) => r.kind === 'rival'), `${MERC_ROSTER_NAMES[i]} has a rival`).toBe(true);
      for (const r of rows) {
        const back = mercBondBetween(r.otherIndex, i);
        expect(back?.kind).toBe(r.kind);
        expect(back?.a === r.otherIndex && back?.b === i || back?.a === i && back?.b === r.otherIndex).toBe(true);
      }
    }
  });

  it('maps the Act 1 tavern offer units to their roster index and refuses rivals', () => {
    const g = createMission(loadDoc(act1Raw), 1);
    const sim = g.sim;
    const offers = sim.towns[0]!.def.mercs ?? [];
    expect(offers.length).toBeGreaterThanOrEqual(4);
    const units = offers.map((o) => o.unit);
    expect(mercRosterIndex(sim, units[0]!)).toBe(0);
    expect(mercRosterIndex(sim, units[2]!)).toBe(2);
    expect(mercRosterIndex(sim, units[3]!)).toBe(3);
    // Henric Voss (0) is serving: his rival Bram Tolliver (1) is refused, his friend Odo Fenwick (2) is allowed.
    sim.hidden[units[0]!] = 0;
    sim.cb.hp[units[0]!] = 100;
    sim.team[units[0]!] = 0;
    expect(rivalInParty(sim, 1, units)).toBe(0);
    expect(rivalInParty(sim, 2, units)).toBeNull();
    expect(rivalInParty(sim, 3, units)).toBe(0);
  });

  it('gives friends within 3 tiles +5% damage and shows the exact badge in the squad HUD', () => {
    const g = createMission(loadDoc(act1Raw), 1);
    const sim = g.sim;
    createHero(sim, 0, 0, false, 1);
    const units = (sim.towns[0]!.def.mercs ?? []).map((o) => o.unit);
    const [henric, , odo] = units;
    for (const [u, tx] of [[henric!, 10], [odo!, 11]] as const) {
      sim.team[u] = 0;
      sim.hidden[u] = 0;
      sim.cb.hp[u] = sim.cb.hpMax[u] = 100;
      sim.x[u] = tx * FP;
      sim.y[u] = 10 * FP;
    }
    expect(mercBondDamageMult(sim, henric!)).toBeCloseTo(1.05, 6);
    expect(mercBondDamageMult(sim, odo!)).toBeCloseTo(1.05, 6);
    const status = bondStatusForUnit(sim, henric!);
    expect(status).toMatchObject({ kind: 'friend', otherName: 'Odo Fenwick', pct: 5, damageMult: 1.05 });
    expect(activeMercBonds(sim)).toEqual([
      { a: 'Henric Voss', b: 'Odo Fenwick', kind: 'friend', distanceTiles: 1, damageMult: 1.05 },
    ]);
    const { members } = extractSquadMembers(sim, new Set());
    expect(members).toHaveLength(3);
    expect(members[1]!.bondBadge).toMatchObject({ kind: 'friend', text: '🤝 +5%' });
    expect(members[2]!.bondBadge).toMatchObject({ kind: 'friend', text: '🤝 +5%' });

    // Out of range: no bond multiplier, no badge.
    sim.x[odo!] = 20 * FP;
    expect(mercBondDamageMult(sim, henric!)).toBe(1);
    expect(bondStatusForUnit(sim, henric!)).toBeNull();
    const far = extractSquadMembers(sim, new Set());
    expect(far.members[1]!.bondBadge).toBeUndefined();
  });

  it('applies the friend bonus to real strike() damage in combat', () => {
    const g = createMission(loadDoc(act1Raw), 1);
    const sim = g.sim;
    createHero(sim, 0, 0, false, 1);
    const units = (sim.towns[0]!.def.mercs ?? []).map((o) => o.unit);
    const [henric, , odo] = units;
    for (const [u, tx] of [[henric!, 10], [odo!, 11]] as const) {
      sim.team[u] = 0;
      sim.hidden[u] = 0;
      sim.cb.hp[u] = sim.cb.hpMax[u] = 100;
      sim.x[u] = tx * FP;
      sim.y[u] = 10 * FP;
    }
    const foe = Array.from({ length: sim.count }, (_, i) => i).find((i) => sim.team[i] !== 0 && !sim.hidden[i]);
    expect(foe).toBeDefined();
    const t = foe!;
    sim.cb.hp[t] = 1_000_000;
    sim.cb.hpMax[t] = 1_000_000;
    // Straight fire strikes avoid miss/part RNG and compare identical hits: friend near vs far.
    const hit = () => {
      const before = sim.cb.hp[t]!;
      strike(sim, t, 100, 100, Elem.Fire, 0, henric!);
      return before - sim.cb.hp[t]!;
    };
    const nearDmg = hit();
    sim.x[odo!] = 20 * FP;
    const farDmg = hit();
    expect(nearDmg).toBeGreaterThan(farDmg);
    expect(farDmg).toBeGreaterThan(0);
  });

  it('applies -5% when two rivals are forced within 3 tiles', () => {
    const g = createMission(loadDoc(act1Raw), 1);
    const sim = g.sim;
    createHero(sim, 0, 0, false, 1);
    const units = (sim.towns[0]!.def.mercs ?? []).map((o) => o.unit);
    const [henric, bram] = units;
    for (const [u, tx] of [[henric!, 10], [bram!, 12]] as const) {
      sim.team[u] = 0;
      sim.hidden[u] = 0;
      sim.cb.hp[u] = sim.cb.hpMax[u] = 100;
      sim.x[u] = tx * FP;
      sim.y[u] = 10 * FP;
    }
    expect(mercBondDamageMult(sim, henric!)).toBeCloseTo(0.95, 6);
    expect(bondStatusForUnit(sim, bram!)).toMatchObject({ kind: 'rival', otherName: 'Henric Voss', pct: -5 });
    const { members } = extractSquadMembers(sim, new Set());
    expect(members[1]!.bondBadge).toMatchObject({ kind: 'rival', text: '⚔ -5%' });
  });
});
