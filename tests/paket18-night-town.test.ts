import { describe, expect, it } from 'vitest';
import { loadDoc } from '../src/mapdoc';
import { BUILT_IN, createMission } from '../src/mission';
import { createHero } from '../src/sim/hero';
import {
  DAY_TICKS,
  DEFAULT_DAY_OFFSET,
  TICKS_PER_HOUR,
  clockText,
  dayTimeOffset,
} from '../src/sim/daynight';
import { FP, type Sim } from '../src/sim/sim';
import { Role, type TownCommand } from '../src/sim/town';
import {
  SHOP_CLOSED_TEXT,
  TAVERN_REST_LABEL,
  TAVERN_REST_TOAST,
  isShopOpen,
  nextDawnOffset,
} from '../src/sim/town-hours';

/** Tick position for a 24h clock time on the 20-minute day (tick 0 = 06:00). */
const tickAt = (h: number, m = 0): number =>
  Math.round(((((h - 6) % 24) + 24) % 24) * TICKS_PER_HOUR + (m / 60) * TICKS_PER_HOUR);

const put = (sim: Sim, u: number, x: number, y: number): void => {
  sim.x[u] = sim.tx[u] = Math.round((x + 0.5) * FP);
  sim.y[u] = sim.ty[u] = Math.round((y + 0.5) * FP);
};
const at = (sim: Sim, role: number): void => {
  const [x, y] = sim.towns[0].door[role]!;
  put(sim, 0, x, y);
};
const cmd = (op: TownCommand['op'], v?: number, list?: number[]): TownCommand => ({
  type: 'town',
  op,
  town: 0,
  v,
  list,
});

function game(dayOffset?: number, cls = 0) {
  const g = createMission(loadDoc(BUILT_IN.market), 1, {
    dayOffset: dayOffset ?? DEFAULT_DAY_OFFSET,
  });
  createHero(g.sim, 0, cls, false, 1);
  return g;
}

describe('paket18 claim 3: shop hours 07:00–19:00', () => {
  it('is closed at 06:59, open 07:00..18:59, closed from 19:00 through the night', () => {
    expect(dayTimeOffset('12')).toBe(tickAt(12));
    expect(isShopOpen(tickAt(6, 59))).toBe(false);
    expect(isShopOpen(tickAt(7, 0))).toBe(true);
    expect(isShopOpen(tickAt(12, 0))).toBe(true);
    expect(isShopOpen(tickAt(18, 59))).toBe(true);
    expect(isShopOpen(tickAt(19, 0))).toBe(false);
    expect(isShopOpen(tickAt(20, 0))).toBe(false);
    expect(isShopOpen(tickAt(23, 0))).toBe(false);
    expect(isShopOpen(tickAt(0, 0))).toBe(false);
    expect(isShopOpen(tickAt(5, 59))).toBe(false);
    // Wraps across whole days: a clock tick plus any number of DAY_TICKS gives the same answer.
    expect(isShopOpen(tickAt(12, 0) + 7 * DAY_TICKS)).toBe(true);
    expect(isShopOpen(tickAt(21, 0) + 3 * DAY_TICKS)).toBe(false);
    // Negative ticks behave like their wrapped position.
    expect(isShopOpen(tickAt(12, 0) - DAY_TICKS)).toBe(true);
    // Boundary is exact to the tick.
    expect(isShopOpen(tickAt(7, 0) - 1)).toBe(false);
    expect(isShopOpen(tickAt(19, 0) - 1)).toBe(true);
  });

  it('nextDawnOffset skips to the next 06:00 (same day before 06:00, +1 day at/after it)', () => {
    expect(clockText(tickAt(20, 0) + nextDawnOffset(tickAt(20, 0), 0))).toBe('06:00');
    expect(nextDawnOffset(tickAt(20, 0), 0)).toBe(10 * TICKS_PER_HOUR);
    expect(nextDawnOffset(tickAt(3, 0), 0)).toBe(3 * TICKS_PER_HOUR);
    expect(clockText(tickAt(3, 0) + nextDawnOffset(tickAt(3, 0), 0))).toBe('06:00');
    expect(nextDawnOffset(tickAt(6, 0), 0)).toBe(DAY_TICKS);
    expect(nextDawnOffset(tickAt(5, 59), 0)).toBe(DAY_TICKS - tickAt(5, 59));
    expect(clockText(tickAt(5, 59) + nextDawnOffset(tickAt(5, 59), 0))).toBe('06:00');
    expect(nextDawnOffset(0, dayTimeOffset('21'))).toBe(9 * TICKS_PER_HOUR);
    expect(nextDawnOffset(1, dayTimeOffset('21'))).toBe(9 * TICKS_PER_HOUR - 1);
    // With a non-zero tick and dayOffset pair the resulting clock still lands on 06:00.
    const tick = 4321;
    const off = 9876;
    const delta = nextDawnOffset(tick, off);
    expect(delta).toBeGreaterThan(0);
    expect(delta).toBeLessThanOrEqual(DAY_TICKS);
    expect(clockText(tick + off + delta)).toBe('06:00');
  });

  it('default boot is 07:00 (DEFAULT_DAY_OFFSET = 1250) and the shop opens right away', () => {
    expect(DEFAULT_DAY_OFFSET).toBe(1250);
    expect(clockText(0 + DEFAULT_DAY_OFFSET)).toBe('07:00');
    // ?time= hook keeps priority and still maps to the same offsets as before.
    expect(dayTimeOffset(null)).toBe(0);
    expect(dayTimeOffset('21')).toBe(tickAt(21));
    const g = game();
    expect(g.sim.dayOffset).toBe(DEFAULT_DAY_OFFSET);
    expect(clockText(g.sim.tick + g.sim.dayOffset)).toBe('07:00');
    at(g.sim, Role.Shop);
    g.sim.now(cmd('enter', Role.Shop));
    expect(g.sim.town.inside).toBe(Role.Shop);
    // A night boot via ?time= is 21:00.
    const night = game(dayTimeOffset('21'));
    expect(night.sim.dayOffset).toBe(tickAt(21));
    expect(clockText(night.sim.tick + night.sim.dayOffset)).toBe('21:00');
  });

  it('sim refuses shop enter and buys at night, and still allows the tavern', () => {
    const g = game(dayTimeOffset('21'));
    const { sim } = g;
    at(sim, Role.Shop);
    sim.now(cmd('enter', Role.Shop));
    expect(sim.town.inside).toBe(-1);
    const gold = sim.cb.gold[0];
    const invBefore = sim.hero!.inv.length;
    sim.cb.gold[0] = 500;
    sim.now(cmd('buy', undefined, [0]));
    expect(sim.cb.gold[0]).toBe(500); // not inside the shop: no purchase
    expect(sim.town.stockRolled?.[0]).not.toBe(true);
    expect(invBefore).toBe(sim.hero!.inv.length);
    sim.cb.gold[0] = gold;
    // Shop still opens at dawn (06:00 is closed; 07:00 opens).
    at(sim, Role.Shop);
    sim.now(cmd('enter', Role.Shop));
    expect(sim.town.inside).toBe(-1);
    sim.dayOffset = tickAt(12);
    sim.now(cmd('enter', Role.Shop));
    expect(sim.town.inside).toBe(Role.Shop);
    // Tavern is open at night.
    const n = game(dayTimeOffset('21')).sim;
    at(n, Role.Tavern);
    n.now(cmd('enter', Role.Tavern));
    expect(n.town.inside).toBe(Role.Tavern);
  });

  it('tavern rest skips to 06:00 without stepping ticks and restores hero HP/MP, free of charge', () => {
    const g = game(dayTimeOffset('21'), 3);
    const { sim } = g;
    at(sim, Role.Tavern);
    sim.now(cmd('enter', Role.Tavern));
    expect(sim.town.inside).toBe(Role.Tavern);
    sim.cb.hp[0] = 3;
    sim.cb.mana[0] = 0;
    const gold = sim.cb.gold[0];
    const tickBefore = sim.tick;
    const offBefore = sim.dayOffset;
    expect(clockText(tickBefore + offBefore)).toBe('21:00');
    sim.now(cmd('rest'));
    expect(sim.tick).toBe(tickBefore); // no intermediate ticks were simulated
    expect(sim.dayOffset).toBe((offBefore + nextDawnOffset(tickBefore, offBefore)) % DAY_TICKS);
    expect(clockText(sim.tick + sim.dayOffset)).toBe('06:00');
    expect(sim.cb.hp[0]).toBe(sim.cb.hpMax[0]);
    expect(sim.cb.mana[0]).toBe(sim.cb.manaMax[0]);
    expect(sim.cb.gold[0]).toBe(gold); // no price charged yet
    // At 03:00 it lands on the same day's 06:00; at 06:00 it waits a whole day.
    const early = game(dayTimeOffset('03')).sim;
    at(early, Role.Tavern);
    early.now(cmd('enter', Role.Tavern));
    const eTick = early.tick;
    const eOff = early.dayOffset;
    early.now(cmd('rest'));
    expect(early.dayOffset).toBe((eOff + nextDawnOffset(eTick, eOff)) % DAY_TICKS);
    expect(clockText(early.tick + early.dayOffset)).toBe('06:00');
    expect(early.dayOffset).toBeLessThan(DAY_TICKS);
    const dawn = game(dayTimeOffset('06')).sim;
    at(dawn, Role.Tavern);
    dawn.now(cmd('enter', Role.Tavern));
    const dOff = dawn.dayOffset;
    dawn.now(cmd('rest'));
    expect(dawn.dayOffset).toBe((dOff + nextDawnOffset(dawn.tick, dOff)) % DAY_TICKS);
    expect(clockText(dawn.tick + dawn.dayOffset)).toBe('06:00');
    // Rest outside the tavern is ignored.
    const outside = game(dayTimeOffset('21')).sim;
    const o0 = outside.dayOffset;
    outside.now(cmd('rest'));
    expect(outside.dayOffset).toBe(o0);
  });

  it('exposes stable English strings for the closed shop and the inn bed', () => {
    expect(SHOP_CLOSED_TEXT).toBe('The shop is closed. It opens at dawn (07:00).');
    expect(TAVERN_REST_LABEL).toBe('Rest until dawn');
    expect(TAVERN_REST_TOAST).toBe('You wake at dawn.');
  });
});
