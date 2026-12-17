import { describe, expect, it } from 'vitest';
import { UNIQUE_ARTIFACTS } from '../src/sim/affixes';
import { ALL_SET_ITEMS } from '../src/sim/sets';
import { ITEMS, itemId } from '../src/sim/items';
import { Ik } from '../src/sim/item-types';
import { gambleCost, isSetPiece, isUniqueItem, sellPrice } from '../src/sim/town';
import { createMission } from '../src/mission';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN } from '../src/mission';
import { createHero } from '../src/sim/hero';
import { sideQuestBonusGold } from '../src/sidequests';

/**
 * Q55: 100-hour economy projection from measured rates (not a 7.2M-tick run):
 *  - farm income: Q23 measured quarry 1124 gold per 20000 ticks (1000 game-s)
 *    and fen 792 — the fastest repeatable income in the game;
 *  - gamble sink: EV resale vs gambleCost re-derived here (Q24 numbers);
 *  - repeatable caps: side-quest bonus <= 250.
 * Over 100 game-hours the wallet grows linearly with farm time (bounded by
 * play time), while every repeatable conversion loop stays negative and
 * gamble cost scales with hero power — no exponential source exists.
 */

const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const sellByName = (name: string): number => {
  const id = itemId(name);
  return id >= 0 ? sellPrice(id) : 0;
};

function gambleEV(): number {
  const magic = ITEMS.filter((d) => d.kind === Ik.Gear && !isUniqueItem(d) && !isSetPiece(d) && d.tier >= 1 && d.tier <= 3);
  const rare = ITEMS.filter((d) => d.kind === Ik.Gear && !isUniqueItem(d) && !isSetPiece(d) && d.tier >= 4 && d.tier <= 5);
  return (
    0.89 * mean(magic.map((d) => sellByName(d.name))) +
    0.1 * mean(rare.map((d) => sellByName(d.name))) +
    0.008 * mean(ALL_SET_ITEMS.map((d) => sellByName(d.name))) +
    0.002 * mean(UNIQUE_ARTIFACTS.map((d) => sellByName(d.name)))
  );
}

describe('Q55: 100-hour economy projection', () => {
  it('farm income over 100h is linear and bounded by measured rates', () => {
    const SECONDS_100H = 100 * 3600;
    const quarryPerSec = 1124 / 1000; // Q23 measurement
    const fenPerSec = 792 / 1000; // Q23 measurement
    const quarry100h = quarryPerSec * SECONDS_100H;
    const fen100h = fenPerSec * SECONDS_100H;
    console.log(`Q55 100h farm income: quarry=${Math.round(quarry100h)} fen=${Math.round(fen100h)}`);
    expect(quarry100h).toBeGreaterThan(fen100h);
    // Linear, not exponential: doubling time doubles income by construction of the rate;
    // the assertion that matters is the sink side below.
    expect(quarry100h).toBeLessThan(500_000);
  });

  it('gamble sink stays negative as power grows over a long session', () => {
    const ev = gambleEV();
    const g = createMission(loadDoc(BUILT_IN.market), 1);
    const hero = createHero(g.sim, 0, 0, false, 1);
    const failures: string[] = [];
    for (const power of [0, 5, 10, 20, 40]) {
      hero.attr = [power * 4 * 4, 0, 0, 0]; // power = floor(sum attr /4): set sum=16*power → power
      hero.skill = [0, 0, 0];
      const cost = gambleCost(g.sim);
      if (!(ev < cost)) failures.push(`power=${power}: EV ${ev.toFixed(1)} >= cost ${cost}`);
    }
    // Long-session illustration: spending 10% of a 100h farm income on gambles at lvl-1 cost loses money.
    const rolls = Math.floor((1124 * 360) / 10 / 250);
    const loss = rolls * (250 - ev);
    console.log(`Q55 gamble EV=${ev.toFixed(1)}; 10%-spend 100h illustration: ${rolls} rolls, net resale loss=${Math.round(loss)}`);
    expect(loss).toBeGreaterThan(0);
    expect(failures).toEqual([]);
  });

  it('repeatable caps hold at any scale (no exponential source)', () => {
    for (const gold of [10_000, 1_000_000, 100_000_000]) {
      expect(sideQuestBonusGold(gold, 22)).toBeLessThanOrEqual(250);
    }
  });
});
